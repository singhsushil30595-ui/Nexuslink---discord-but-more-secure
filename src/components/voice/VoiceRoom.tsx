import React, { useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext.tsx';
import {
  Mic,
  MicOff,
  Headphones,
  Video,
  VideoOff,
  ScreenShare,
  PhoneOff,
  Settings,
  Radio,
  Volume2,
} from 'lucide-react';
import { Avatar } from '../common/Avatar.tsx';
import { webrtcService } from '../../services/webrtc.ts';
import { VoiceParticipant } from '../../types/index.ts';
import {
  AudioFrequencyVisualizer,
  FrequencyRippleRings,
  VoiceSoundwaveBadge,
} from './AudioFrequencyVisualizer.tsx';

interface VideoTileProps {
  participant: VoiceParticipant;
  isMe: boolean;
  localStream: MediaStream | null;
  audioLevel?: number;
}

const VideoTile: React.FC<VideoTileProps> = ({ participant, isMe, localStream, audioLevel = 0 }) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current) {
      if (isMe && localStream && participant.isCameraOn) {
        videoRef.current.srcObject = localStream;
      } else if (participant.stream && participant.isCameraOn) {
        videoRef.current.srcObject = participant.stream;
      }
    }
  }, [participant.isCameraOn, isMe, localStream, participant.stream]);

  return (
    <div
      className={`relative rounded-3xl overflow-hidden bg-[var(--bg-surface)] border transition-all duration-300 aspect-video flex items-center justify-center group ${
        participant.isSpeaking
          ? 'border-sky-400 shadow-2xl shadow-sky-400/30 ring-2 ring-sky-400/70'
          : 'border-[var(--border-subtle)] hover:border-white/20'
      }`}
    >
      {participant.isCameraOn ? (
        <div className="relative w-full h-full">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted={isMe}
            className="w-full h-full object-cover"
          />
          {/* Live Frequency Equalizer Overlay when speaking on camera */}
          {participant.isSpeaking && (
            <div className="absolute top-3 right-3 z-10 animate-in fade-in zoom-in-95">
              <AudioFrequencyVisualizer
                isSpeaking={participant.isSpeaking}
                isMe={isMe}
                audioLevel={audioLevel}
                barCount={8}
                variant="bars"
                className="h-8 !bg-black/70 !border-sky-400/50 shadow-lg"
              />
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-2.5 z-10 px-4 py-3">
          <div className="relative">
            {/* Concentric acoustic ripple rings when speaking */}
            <FrequencyRippleRings isSpeaking={participant.isSpeaking} />
            <Avatar
              name={participant.userName}
              color={participant.userColor}
              size="lg"
              className={participant.isSpeaking ? 'scale-110 transition-transform duration-200' : ''}
            />
          </div>

          <div className="flex flex-col items-center gap-1">
            <span className="text-sm font-semibold text-[var(--text-primary)] tracking-tight">
              {participant.userName} {isMe ? '(You)' : ''}
            </span>

            {/* Dynamic visual audio frequency waveform bars */}
            <AudioFrequencyVisualizer
              isSpeaking={participant.isSpeaking}
              isMe={isMe}
              audioLevel={audioLevel}
              barCount={14}
              variant="wave"
              className="w-40 h-6"
            />
          </div>
        </div>
      )}

      {/* Participant Name & Status Overlay */}
      <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between text-xs font-semibold px-2.5 py-1.5 rounded-xl bg-black/70 backdrop-blur-md text-white z-10 border border-white/10 shadow-md">
        <div className="flex items-center gap-2 truncate">
          <span className="truncate">{participant.userName}</span>
          {/* Animated soundwave badge */}
          <VoiceSoundwaveBadge isSpeaking={participant.isSpeaking} />
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {participant.isMuted && <MicOff className="w-3.5 h-3.5 text-rose-400" />}
          {participant.isDeafened && <Headphones className="w-3.5 h-3.5 text-rose-400" />}
        </div>
      </div>
    </div>
  );
};

export const VoiceRoom: React.FC = () => {
  const {
    currentChannel,
    voiceParticipants,
    leaveVoiceChannel,
    isMuted,
    toggleMute,
    isDeafened,
    toggleDeafen,
    isCameraOn,
    toggleCamera,
    isScreenSharing,
    toggleScreenShare,
    currentUser,
    audioLevel,
    setIsSettingsOpen,
  } = useApp();

  const screenVideoRef = useRef<HTMLVideoElement>(null);
  const localStream = webrtcService.getLocalStream();
  const screenStream = webrtcService.getScreenStream();

  const activeSpeaker = voiceParticipants.find((p) => p.isSpeaking);

  useEffect(() => {
    if (screenVideoRef.current && screenStream && isScreenSharing) {
      screenVideoRef.current.srcObject = screenStream;
    }
  }, [screenStream, isScreenSharing]);

  if (!currentChannel) return null;

  return (
    <div className="flex-1 bg-[var(--bg-canvas)] p-4 flex flex-col justify-between overflow-hidden relative">
      {/* Top Channel Audio Badge & Real-Time Speaking Indicator */}
      <div className="flex items-center justify-between z-10 gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full water-pill backdrop-blur-md">
            <Radio className="w-4 h-4 text-sky-400 animate-pulse" />
            <span className="text-xs font-bold text-[var(--text-primary)] tracking-tight">{currentChannel.name}</span>
            <span className="text-[11px] text-sky-400 font-mono">· Active Voice Session</span>
          </div>

          {/* Real-time speaking status & mini equalizer */}
          {activeSpeaker && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-sky-500/15 border border-sky-400/40 text-xs text-sky-300 animate-in fade-in duration-150 backdrop-blur-md">
              <Volume2 className="w-3.5 h-3.5 text-sky-400 animate-pulse" />
              <AudioFrequencyVisualizer
                isSpeaking={true}
                isMe={activeSpeaker.userId === currentUser.id}
                audioLevel={audioLevel}
                barCount={5}
                variant="compact"
                className="h-3"
              />
              <span className="font-semibold text-[11px] truncate max-w-[120px]">
                {activeSpeaker.userName} speaking
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-[var(--text-muted)] font-mono">
            {voiceParticipants.length} Connected
          </span>
        </div>
      </div>

      {/* Screen Share Stage (if active) */}
      {isScreenSharing && (
        <div className="flex-1 my-3 bg-black rounded-3xl border border-sky-500/30 overflow-hidden relative shadow-2xl flex items-center justify-center">
          <video
            ref={screenVideoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-contain"
          />
          <div className="absolute top-3 left-3 px-3 py-1 rounded-xl bg-black/70 backdrop-blur-md text-xs font-semibold text-white flex items-center gap-2">
            <ScreenShare className="w-4 h-4 text-sky-400" />
            <span>Screen Share: {currentUser.displayName}</span>
          </div>
        </div>
      )}

      {/* Participant Video/Audio Grid */}
      <div
        className={`flex-1 my-3 grid gap-3 items-center justify-center ${
          voiceParticipants.length <= 1
            ? 'grid-cols-1 max-w-xl mx-auto w-full'
            : voiceParticipants.length === 2
            ? 'grid-cols-1 sm:grid-cols-2 max-w-4xl mx-auto w-full'
            : 'grid-cols-2 lg:grid-cols-3 w-full'
        }`}
      >
        {voiceParticipants.map((participant) => (
          <VideoTile
            key={participant.userId}
            participant={participant}
            isMe={participant.userId === currentUser.id}
            localStream={localStream}
            audioLevel={participant.userId === currentUser.id ? audioLevel : 0.65}
          />
        ))}
      </div>

      {/* Floating Call Control Dock with Cute 3D Water Bubbles */}
      <div className="flex items-center justify-center gap-2 sm:gap-3 py-2 z-10">
        <div className="flex items-center gap-2 px-4 py-3 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-2xl backdrop-blur-xl">
          {/* Mute Button */}
          <button
            onClick={toggleMute}
            className={`w-11 h-11 rounded-full flex items-center justify-center transition-all cursor-pointer ${
              isMuted
                ? 'bg-rose-600 text-white shadow-lg shadow-rose-600/30'
                : 'water-bubble text-[var(--text-primary)]'
            }`}
            title={isMuted ? 'Unmute Microphone' : 'Mute Microphone'}
            aria-label={isMuted ? 'Unmute' : 'Mute'}
          >
            {isMuted ? <MicOff className="w-5 h-5 text-white" /> : <Mic className="w-5 h-5" />}
          </button>

          {/* Deafen Button */}
          <button
            onClick={toggleDeafen}
            className={`w-11 h-11 rounded-full flex items-center justify-center transition-all cursor-pointer ${
              isDeafened
                ? 'bg-rose-600 text-white shadow-lg shadow-rose-600/30'
                : 'water-bubble text-[var(--text-primary)]'
            }`}
            title={isDeafened ? 'Undeafen' : 'Deafen'}
            aria-label={isDeafened ? 'Undeafen' : 'Deafen'}
          >
            <Headphones className="w-5 h-5" />
          </button>

          {/* Camera Button */}
          <button
            onClick={toggleCamera}
            className={`w-11 h-11 rounded-full flex items-center justify-center transition-all cursor-pointer ${
              isCameraOn
                ? 'water-bubble-active text-white'
                : 'water-bubble text-[var(--text-primary)]'
            }`}
            title={isCameraOn ? 'Turn Off Camera' : 'Turn On Camera'}
            aria-label={isCameraOn ? 'Stop Camera' : 'Start Camera'}
          >
            {isCameraOn ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
          </button>

          {/* Screen Share Button */}
          <button
            onClick={toggleScreenShare}
            className={`w-11 h-11 rounded-full flex items-center justify-center transition-all cursor-pointer ${
              isScreenSharing
                ? 'water-bubble-active text-white'
                : 'water-bubble text-[var(--text-primary)]'
            }`}
            title={isScreenSharing ? 'Stop Screen Share' : 'Share Screen'}
            aria-label={isScreenSharing ? 'Stop Screen Share' : 'Share Screen'}
          >
            <ScreenShare className="w-5 h-5" />
          </button>

          {/* Settings Button */}
          <button
            onClick={() => setIsSettingsOpen(true)}
            className="w-11 h-11 rounded-full water-bubble text-[var(--text-primary)] flex items-center justify-center cursor-pointer transition-all"
            title="Audio & Video Settings"
            aria-label="Audio and Video Settings"
          >
            <Settings className="w-5 h-5" />
          </button>

          {/* Disconnect Button */}
          <button
            onClick={leaveVoiceChannel}
            className="w-11 h-11 rounded-full bg-rose-600 hover:bg-rose-500 text-white flex items-center justify-center transition-all shadow-lg shadow-rose-600/40 ml-1 cursor-pointer"
            title="Disconnect Call"
            aria-label="Disconnect Voice Call"
          >
            <PhoneOff className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
