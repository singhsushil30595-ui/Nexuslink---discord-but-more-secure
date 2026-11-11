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
  Maximize2,
} from 'lucide-react';
import { Avatar } from '../common/Avatar.tsx';
import { webrtcService } from '../../services/webrtc.ts';
import { VoiceParticipant } from '../../types/index.ts';

interface VideoTileProps {
  participant: VoiceParticipant;
  isMe: boolean;
  localStream: MediaStream | null;
}

const VideoTile: React.FC<VideoTileProps> = ({ participant, isMe, localStream }) => {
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
      className={`relative rounded-2xl overflow-hidden bg-slate-900 border transition-all duration-200 aspect-video flex items-center justify-center group ${
        participant.isSpeaking
          ? 'border-emerald-500 shadow-lg shadow-emerald-500/20 ring-2 ring-emerald-500/50'
          : 'border-white/10'
      }`}
    >
      {participant.isCameraOn ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted={isMe}
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="flex flex-col items-center gap-3">
          <div className="relative">
            <Avatar
              name={participant.userName}
              color={participant.userColor}
              size="lg"
              className={participant.isSpeaking ? 'scale-110 transition-transform' : ''}
            />
            {participant.isSpeaking && (
              <span className="absolute -inset-1 rounded-full ring-2 ring-emerald-400 animate-ping opacity-75" />
            )}
          </div>
          <span className="text-sm font-semibold text-white tracking-tight">
            {participant.userName} {isMe ? '(You)' : ''}
          </span>
        </div>
      )}

      {/* Participant Name & Status Overlay */}
      <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between text-xs font-semibold px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur-md text-white">
        <span className="truncate">{participant.userName}</span>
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
    setIsSettingsOpen,
  } = useApp();

  const screenVideoRef = useRef<HTMLVideoElement>(null);
  const localStream = webrtcService.getLocalStream();
  const screenStream = webrtcService.getScreenStream();

  useEffect(() => {
    if (screenVideoRef.current && screenStream && isScreenSharing) {
      screenVideoRef.current.srcObject = screenStream;
    }
  }, [screenStream, isScreenSharing]);

  if (!currentChannel) return null;

  return (
    <div className="flex-1 bg-[#090d16] p-4 flex flex-col justify-between overflow-hidden relative">
      {/* Top Channel Audio Badge */}
      <div className="flex items-center justify-between z-10">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/80 border border-white/10 backdrop-blur-md">
          <Radio className="w-4 h-4 text-emerald-400 animate-pulse" />
          <span className="text-xs font-bold text-white tracking-tight">{currentChannel.name}</span>
          <span className="text-[11px] text-emerald-400 font-mono">· Active Session</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400 font-mono">
            {voiceParticipants.length} Connected
          </span>
        </div>
      </div>

      {/* Screen Share Stage (if active) */}
      {isScreenSharing && (
        <div className="flex-1 my-3 bg-black rounded-2xl border border-indigo-500/30 overflow-hidden relative shadow-2xl flex items-center justify-center">
          <video
            ref={screenVideoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-contain"
          />
          <div className="absolute top-3 left-3 px-3 py-1 rounded-lg bg-black/70 backdrop-blur-md text-xs font-semibold text-white flex items-center gap-2">
            <ScreenShare className="w-4 h-4 text-indigo-400" />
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
          />
        ))}
      </div>

      {/* Floating Call Control Dock */}
      <div className="flex items-center justify-center gap-2 sm:gap-3 py-2 z-10">
        <div className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-slate-900/90 border border-white/10 shadow-2xl backdrop-blur-xl">
          {/* Mute Button */}
          <button
            onClick={toggleMute}
            className={`p-3 rounded-xl transition-all ${
              isMuted
                ? 'bg-rose-600 text-white shadow-lg shadow-rose-600/30'
                : 'bg-slate-800 text-slate-200 hover:bg-slate-700 hover:text-white'
            }`}
            title={isMuted ? 'Unmute Microphone' : 'Mute Microphone'}
            aria-label={isMuted ? 'Unmute' : 'Mute'}
          >
            {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>

          {/* Deafen Button */}
          <button
            onClick={toggleDeafen}
            className={`p-3 rounded-xl transition-all ${
              isDeafened
                ? 'bg-rose-600 text-white shadow-lg shadow-rose-600/30'
                : 'bg-slate-800 text-slate-200 hover:bg-slate-700 hover:text-white'
            }`}
            title={isDeafened ? 'Undeafen' : 'Deafen'}
            aria-label={isDeafened ? 'Undeafen' : 'Deafen'}
          >
            <Headphones className="w-5 h-5" />
          </button>

          {/* Camera Button */}
          <button
            onClick={toggleCamera}
            className={`p-3 rounded-xl transition-all ${
              isCameraOn
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'bg-slate-800 text-slate-200 hover:bg-slate-700 hover:text-white'
            }`}
            title={isCameraOn ? 'Turn Off Camera' : 'Turn On Camera'}
            aria-label={isCameraOn ? 'Stop Camera' : 'Start Camera'}
          >
            {isCameraOn ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
          </button>

          {/* Screen Share Button */}
          <button
            onClick={toggleScreenShare}
            className={`p-3 rounded-xl transition-all ${
              isScreenSharing
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30'
                : 'bg-slate-800 text-slate-200 hover:bg-slate-700 hover:text-white'
            }`}
            title={isScreenSharing ? 'Stop Screen Share' : 'Share Screen'}
            aria-label={isScreenSharing ? 'Stop Screen Share' : 'Share Screen'}
          >
            <ScreenShare className="w-5 h-5" />
          </button>

          {/* Settings Button */}
          <button
            onClick={() => setIsSettingsOpen(true)}
            className="p-3 rounded-xl bg-slate-800 text-slate-200 hover:bg-slate-700 hover:text-white transition-all"
            title="Audio & Video Settings"
            aria-label="Audio and Video Settings"
          >
            <Settings className="w-5 h-5" />
          </button>

          {/* Disconnect Button */}
          <button
            onClick={leaveVoiceChannel}
            className="p-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white transition-all shadow-lg shadow-rose-600/40 ml-1"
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
