import React, { useState, useRef } from 'react';
import { Play, Pause, Volume2, VolumeX, Maximize } from 'lucide-react';

interface HeroVideoProps {
  customVideoUrl?: string;
}

export const HeroVideo: React.FC<HeroVideoProps> = ({ customVideoUrl }) => {
  const primaryVideo = 'https://midimaisonvideo.vercel.app/Midi_Maison01.mp4';
  const [videoSrc] = useState<string>(customVideoUrl || primaryVideo);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [isMuted, setIsMuted] = useState<boolean>(true);
  const videoRef = useRef<HTMLVideoElement>(null);

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const toggleFullscreen = () => {
    if (videoRef.current) {
      if (videoRef.current.requestFullscreen) {
        videoRef.current.requestFullscreen();
      }
    }
  };

  return (
    <section className="relative w-full max-w-6xl sm:max-w-7xl mx-auto px-0 sm:px-6 lg:px-8 pt-0 sm:pt-6 select-none">
      {/* Screen-wide video on mobile, framed on desktop */}
      <div className="relative w-full aspect-video sm:min-h-[480px] flex items-center justify-center bg-slate-950 rounded-none sm:rounded-3xl border-x-0 sm:border-x border-slate-200/80 overflow-hidden shadow-2xl group">
        <video
          ref={videoRef}
          src={`${videoSrc}#t=1`}
          autoPlay
          loop
          muted={isMuted}
          playsInline
          className="w-full h-full object-cover"
          onLoadedMetadata={(e) => {
            if (e.currentTarget.currentTime < 1) {
              e.currentTarget.currentTime = 1;
            }
          }}
          onEnded={(e) => {
            e.currentTarget.currentTime = 1;
            e.currentTarget.play();
          }}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
        />

        {/* Subtle Luxury Film Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 pointer-events-none" />

        {/* Center Play Overlay when Paused */}
        {!isPlaying && (
          <button
            onClick={togglePlay}
            className="absolute z-20 w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-md border border-white/40 flex items-center justify-center text-white transition-all duration-300 transform hover:scale-105 cursor-pointer shadow-2xl"
            aria-label="Play video"
          >
            <Play className="w-8 h-8 sm:w-10 sm:h-10 fill-white translate-x-0.5" />
          </button>
        )}

        {/* Bottom Video Controls Bar */}
        <div className="absolute bottom-0 inset-x-0 p-4 sm:p-6 z-10 flex items-center justify-between opacity-80 group-hover:opacity-100 transition-opacity duration-300">
          <div className="flex items-center gap-3">
            <button
              onClick={togglePlay}
              className="w-10 h-10 rounded-full bg-black/50 hover:bg-black/80 backdrop-blur-md border border-white/20 flex items-center justify-center text-white transition-colors cursor-pointer"
              aria-label={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 translate-x-0.5" />}
            </button>

            <button
              onClick={toggleMute}
              className="w-10 h-10 rounded-full bg-black/50 hover:bg-black/80 backdrop-blur-md border border-white/20 flex items-center justify-center text-white transition-colors cursor-pointer"
              aria-label={isMuted ? 'Unmute' : 'Mute'}
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>

          <button
            onClick={toggleFullscreen}
            className="w-10 h-10 rounded-full bg-black/50 hover:bg-black/80 backdrop-blur-md border border-white/20 flex items-center justify-center text-white transition-colors cursor-pointer"
            aria-label="Fullscreen"
          >
            <Maximize className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
};
