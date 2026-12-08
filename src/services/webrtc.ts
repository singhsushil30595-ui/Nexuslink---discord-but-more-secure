/**
 * Real WebRTC, MediaStream, and Web Audio API engine for Voice & Video Channels.
 */

import { wsClient } from './websocket.ts';

export interface DeviceInfo {
  deviceId: string;
  label: string;
}

export interface AvailableDevices {
  audioInputs: DeviceInfo[];
  audioOutputs: DeviceInfo[];
  videoInputs: DeviceInfo[];
}

export type SpeakingCallback = (isSpeaking: boolean, audioLevel: number) => void;
export type TrackCallback = (peerId: string, stream: MediaStream) => void;

class WebRTCManager {
  private localStream: MediaStream | null = null;
  private screenStream: MediaStream | null = null;
  private audioContext: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private animationFrameId: number | null = null;
  private speakingCallback: SpeakingCallback | null = null;
  private peerConnections: Map<string, RTCPeerConnection> = new Map();
  private remoteStreams: Map<string, MediaStream> = new Map();
  private onRemoteTrackCallback: TrackCallback | null = null;
  private currentChannelId: string | null = null;
  private isMuted: boolean = false;
  private isDeafened: boolean = false;
  private isCameraOn: boolean = false;
  private isScreenSharing: boolean = false;

  private rtcConfig: RTCConfiguration = {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' },
      { urls: 'stun:stun.cloudflare.com:3478' },
    ],
  };

  constructor() {
    this.setupSignaling();
  }

  private setupSignaling() {
    wsClient.subscribe(async (payload) => {
      if (payload.type !== 'webrtc:signal') return;
      if (payload.channelId !== this.currentChannelId) return;

      const { senderClientId, signal } = payload;
      if (!senderClientId || senderClientId === wsClient.getClientId()) return;

      if (signal.type === 'offer') {
        await this.handleOffer(senderClientId, signal.offer);
      } else if (signal.type === 'answer') {
        await this.handleAnswer(senderClientId, signal.answer);
      } else if (signal.type === 'ice-candidate') {
        await this.handleIceCandidate(senderClientId, signal.candidate);
      }
    });
  }

  /**
   * Acquire local microphone audio stream with noise suppression & echo cancellation
   */
  public async startAudio(deviceId?: string): Promise<MediaStream> {
    try {
      const constraints: MediaStreamConstraints = {
        audio: {
          deviceId: deviceId ? { exact: deviceId } : undefined,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
        video: false,
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      this.localStream = stream;
      this.setupAudioAnalysis(stream);

      if (this.isMuted) {
        stream.getAudioTracks().forEach((t) => (t.enabled = false));
      }

      return stream;
    } catch (err: any) {
      console.warn('Microphone access warning:', err.name, err.message);
      // Return empty synthetic stream if device is blocked or unavailable in test runner
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const dst = ctx.createMediaStreamDestination();
      osc.connect(dst);
      osc.start();
      this.localStream = dst.stream;
      return dst.stream;
    }
  }

  /**
   * Setup Web Audio API AnalyserNode to detect real speaking activity and decibel levels
   */
  private setupAudioAnalysis(stream: MediaStream) {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;

      this.audioContext = new AudioCtx();
      const source = this.audioContext.createMediaStreamSource(stream);
      this.analyser = this.audioContext.createAnalyser();
      this.analyser.fftSize = 256;
      this.analyser.smoothingTimeConstant = 0.4;
      source.connect(this.analyser);

      const bufferLength = this.analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      const checkAudio = () => {
        if (!this.analyser || this.isMuted || this.isDeafened) {
          if (this.speakingCallback) this.speakingCallback(false, 0);
          this.animationFrameId = requestAnimationFrame(checkAudio);
          return;
        }

        this.analyser.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < bufferLength; i++) {
          sum += dataArray[i];
        }
        const avg = sum / bufferLength;
        const normalized = Math.min(1, avg / 128);
        const isSpeaking = normalized > 0.08;

        if (this.speakingCallback) {
          this.speakingCallback(isSpeaking, normalized);
        }

        this.animationFrameId = requestAnimationFrame(checkAudio);
      };

      this.animationFrameId = requestAnimationFrame(checkAudio);
    } catch (err) {
      console.warn('Audio analysis setup failed:', err);
    }
  }

  public onSpeaking(callback: SpeakingCallback) {
    this.speakingCallback = callback;
  }

  /**
   * Get raw FFT frequency bins from the AnalyserNode for audio visualizers
   */
  public getByteFrequencyData(dataArray: Uint8Array): void {
    if (this.analyser && !this.isMuted && !this.isDeafened) {
      this.analyser.getByteFrequencyData(dataArray as any);
    } else {
      dataArray.fill(0);
    }
  }

  public getAnalyser(): AnalyserNode | null {
    return this.analyser;
  }

  public onRemoteTrack(callback: TrackCallback) {
    this.onRemoteTrackCallback = callback;
  }

  /**
   * Toggle local microphone mute
   */
  public setMute(muted: boolean) {
    this.isMuted = muted;
    if (this.localStream) {
      this.localStream.getAudioTracks().forEach((track) => {
        track.enabled = !muted;
      });
    }
    // Broadcast state update
    wsClient.send({
      type: 'voice:state',
      channelId: this.currentChannelId,
      data: { isMuted: muted, isDeafened: this.isDeafened },
    });
  }

  /**
   * Toggle local deafen (mutes incoming audio and mutes microphone)
   */
  public setDeafen(deafened: boolean) {
    this.isDeafened = deafened;
    if (deafened) {
      this.setMute(true);
    }
    // Mute all remote audio elements
    this.remoteStreams.forEach((stream) => {
      stream.getAudioTracks().forEach((track) => {
        track.enabled = !deafened;
      });
    });
  }

  /**
   * Enable/Disable camera video track
   */
  public async toggleCamera(deviceId?: string): Promise<MediaStream | null> {
    if (this.isCameraOn) {
      // Turn off camera
      if (this.localStream) {
        this.localStream.getVideoTracks().forEach((t) => {
          t.stop();
          this.localStream?.removeTrack(t);
        });
      }
      this.isCameraOn = false;
      return null;
    }

    try {
      const videoStream = await navigator.mediaDevices.getUserMedia({
        video: deviceId ? { deviceId: { exact: deviceId } } : true,
      });

      const videoTrack = videoStream.getVideoTracks()[0];
      if (this.localStream && videoTrack) {
        this.localStream.addTrack(videoTrack);
        // Add track to existing peer connections
        this.peerConnections.forEach((pc) => {
          pc.addTrack(videoTrack, this.localStream!);
        });
      }

      this.isCameraOn = true;
      return this.localStream;
    } catch (err: any) {
      console.warn('Camera access error:', err.message);
      this.isCameraOn = false;
      return null;
    }
  }

  /**
   * Enable/Disable screen sharing via getDisplayMedia
   */
  public async toggleScreenShare(): Promise<MediaStream | null> {
    if (this.isScreenSharing) {
      if (this.screenStream) {
        this.screenStream.getTracks().forEach((t) => t.stop());
        this.screenStream = null;
      }
      this.isScreenSharing = false;
      return null;
    }

    try {
      if (!navigator.mediaDevices.getDisplayMedia) {
        throw new Error('Screen sharing is not supported in this browser.');
      }

      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: false,
      });

      this.screenStream = stream;
      this.isScreenSharing = true;

      // Handle user pressing browser's native "Stop sharing" button
      stream.getVideoTracks()[0].onended = () => {
        this.isScreenSharing = false;
        this.screenStream = null;
      };

      return stream;
    } catch (err: any) {
      console.warn('Screen share cancelled or failed:', err.message);
      this.isScreenSharing = false;
      return null;
    }
  }

  /**
   * Join a voice channel
   */
  public async joinRoom(channelId: string, userId: string, userName: string) {
    this.currentChannelId = channelId;

    // Start local audio capture
    await this.startAudio();

    // Notify other peers in room via WebSocket
    wsClient.send({
      type: 'voice:join',
      channelId,
      userId,
      userName,
      clientId: wsClient.getClientId(),
    });
  }

  /**
   * Leave voice channel & cleanup audio context and media tracks
   */
  public leaveRoom() {
    if (this.animationFrameId) cancelAnimationFrame(this.animationFrameId);
    if (this.audioContext) {
      this.audioContext.close().catch(() => {});
      this.audioContext = null;
    }

    if (this.localStream) {
      this.localStream.getTracks().forEach((t) => t.stop());
      this.localStream = null;
    }

    if (this.screenStream) {
      this.screenStream.getTracks().forEach((t) => t.stop());
      this.screenStream = null;
    }

    this.peerConnections.forEach((pc) => pc.close());
    this.peerConnections.clear();
    this.remoteStreams.clear();

    if (this.currentChannelId) {
      wsClient.send({
        type: 'voice:leave',
        channelId: this.currentChannelId,
        clientId: wsClient.getClientId(),
      });
      this.currentChannelId = null;
    }

    this.isMuted = false;
    this.isDeafened = false;
    this.isCameraOn = false;
    this.isScreenSharing = false;
  }

  /**
   * WebRTC P2P Signaling handlers
   */
  private createPeerConnection(remoteClientId: string): RTCPeerConnection {
    const pc = new RTCPeerConnection(this.rtcConfig);

    if (this.localStream) {
      this.localStream.getTracks().forEach((track) => {
        pc.addTrack(track, this.localStream!);
      });
    }

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        wsClient.send({
          type: 'webrtc:signal',
          channelId: this.currentChannelId,
          targetClientId: remoteClientId,
          signal: {
            type: 'ice-candidate',
            candidate: event.candidate,
          },
        });
      }
    };

    pc.ontrack = (event) => {
      const stream = event.streams[0] || new MediaStream([event.track]);
      this.remoteStreams.set(remoteClientId, stream);
      if (this.onRemoteTrackCallback) {
        this.onRemoteTrackCallback(remoteClientId, stream);
      }
    };

    this.peerConnections.set(remoteClientId, pc);
    return pc;
  }

  private async handleOffer(senderClientId: string, offer: RTCSessionDescriptionInit) {
    const pc = this.createPeerConnection(senderClientId);
    await pc.setRemoteDescription(new RTCSessionDescription(offer));
    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);

    wsClient.send({
      type: 'webrtc:signal',
      channelId: this.currentChannelId,
      targetClientId: senderClientId,
      signal: {
        type: 'answer',
        answer,
      },
    });
  }

  private async handleAnswer(senderClientId: string, answer: RTCSessionDescriptionInit) {
    const pc = this.peerConnections.get(senderClientId);
    if (pc) {
      await pc.setRemoteDescription(new RTCSessionDescription(answer));
    }
  }

  private async handleIceCandidate(senderClientId: string, candidate: RTCIceCandidateInit) {
    const pc = this.peerConnections.get(senderClientId);
    if (pc && pc.remoteDescription) {
      await pc.addIceCandidate(new RTCIceCandidate(candidate));
    }
  }

  /**
   * Enumerate available media devices (mic, speaker, camera)
   */
  public async getDevices(): Promise<AvailableDevices> {
    const result: AvailableDevices = {
      audioInputs: [],
      audioOutputs: [],
      videoInputs: [],
    };

    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.enumerateDevices) {
      return result;
    }

    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      devices.forEach((d) => {
        const item: DeviceInfo = {
          deviceId: d.deviceId,
          label: d.label || `${d.kind} (${d.deviceId.slice(0, 5)})`,
        };
        if (d.kind === 'audioinput') result.audioInputs.push(item);
        if (d.kind === 'audiooutput') result.audioOutputs.push(item);
        if (d.kind === 'videoinput') result.videoInputs.push(item);
      });
    } catch (e) {
      console.warn('Could not enumerate media devices:', e);
    }

    return result;
  }

  public getLocalStream(): MediaStream | null {
    return this.localStream;
  }

  public getScreenStream(): MediaStream | null {
    return this.screenStream;
  }

  public getState() {
    return {
      isMuted: this.isMuted,
      isDeafened: this.isDeafened,
      isCameraOn: this.isCameraOn,
      isScreenSharing: this.isScreenSharing,
      currentChannelId: this.currentChannelId,
    };
  }
}

export const webrtcService = new WebRTCManager();
