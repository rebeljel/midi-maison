import React, { useState, useRef, useEffect } from 'react';
import Player from '@vimeo/player';
import {
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  Moon,
  Sun,
} from 'lucide-react';

const CenteredPlayIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M9 7.3C9 6.65 9.7 6.25 10.26 6.58L17.96 11.28C18.49 11.61 18.49 12.39 17.96 12.72L10.26 17.42C9.7 17.75 9 17.35 9 16.7V7.3Z"
      fill="currentColor"
    />
  </svg>
);

interface FilmItem {
  id: string;
  accessibleName: string;
  vimeoId: string;
  hash: string;
  durationSeconds: number;
  thumbnailUrl: string;
}

const FILMS: FilmItem[] = [
  {
    id: 'midi-maison-02',
    accessibleName: 'Film 1',
    vimeoId: '1252168340',
    hash: '1deb3dbad0',
    durationSeconds: 38,
    thumbnailUrl:
      'https://i.vimeocdn.com/video/2233245251-9b2ff5ce99da17af827b28fa4c2be6370f70312c55522d33d04cc91ed09da676-d_1280x720?region=us',
  },
  {
    id: 'midi-maison-house-01',
    accessibleName: 'Film 2',
    vimeoId: '1252169079',
    hash: '0569529564',
    durationSeconds: 59,
    thumbnailUrl:
      'https://i.vimeocdn.com/video/2233246101-af3c21f6dbbff779b0ca4482267ac3e116476e4213955a49a5dfeca97b8a6cd4-d_1280x720?region=us',
  },
];

export const HeroVideo: React.FC = () => {
  const [activeFilm, setActiveFilm] = useState<FilmItem>(FILMS[0]);
  const [playSession, setPlaySession] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [isMuted, setIsMuted] = useState<boolean>(true);
  const [isTransitioning, setIsTransitioning] = useState<boolean>(false);
  const [isTheaterMode, setIsTheaterMode] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(FILMS[0].durationSeconds);
  const [failedThumbnails, setFailedThumbnails] = useState<Record<string, boolean>>({});

  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const playerRef = useRef<Player | null>(null);
  const wantAudioRef = useRef<boolean>(false);

  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isTheaterMode && !document.fullscreenElement) {
        setIsTheaterMode(false);
      }
    };

    document.addEventListener('fullscreenchange', handleFsChange);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('fullscreenchange', handleFsChange);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isTheaterMode]);

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;

    let cancelled = false;
    const player = new Player(iframe);
    playerRef.current = player;

    const veilSafetyTimer = window.setTimeout(() => {
      if (!cancelled) setIsTransitioning(false);
    }, 1600);

    const onPlay = () => {
      if (cancelled) return;
      setIsPlaying(true);
      setIsTransitioning(false);
    };

    const onPause = () => {
      if (cancelled) return;
      setIsPlaying(false);
    };

    const onTimeUpdate = (data: { seconds: number; duration: number }) => {
      if (cancelled) return;
      setCurrentTime(data.seconds);
      if (data.duration > 0) {
        setDuration(data.duration);
      }
    };

    const onVolumeChange = (data: { muted?: boolean; volume: number }) => {
      if (cancelled) return;
      if (typeof data.muted === 'boolean') {
        setIsMuted(data.muted || data.volume === 0);
      } else {
        setIsMuted(data.volume === 0);
      }
    };

    player.on('play', onPlay);
    player.on('pause', onPause);
    player.on('timeupdate', onTimeUpdate);
    player.on('volumechange', onVolumeChange);

    player
      .ready()
      .then(async () => {
        if (cancelled) return;

        try {
          const d = await player.getDuration();
          if (!cancelled && d > 0) setDuration(d);
        } catch {
          // Ignore duration query failure
        }

        if (wantAudioRef.current) {
          try {
            await player.setMuted(false);
            await player.setVolume(1);
            await player.play();
            if (!cancelled) {
              setIsMuted(false);
              setIsPlaying(true);
              setIsTransitioning(false);
            }
            return;
          } catch {
            // Unmuted playback blocked by browser policy; fall back to muted playback
          }
        }

        try {
          await player.setMuted(true);
          await player.play();
          if (!cancelled) {
            setIsMuted(true);
            setIsPlaying(true);
            setIsTransitioning(false);
          }
        } catch {
          if (!cancelled) {
            setIsPlaying(false);
            setIsTransitioning(false);
          }
        }
      })
      .catch(() => {
        if (!cancelled) setIsTransitioning(false);
      });

    return () => {
      cancelled = true;
      window.clearTimeout(veilSafetyTimer);
      player.off('play', onPlay);
      player.off('pause', onPause);
      player.off('timeupdate', onTimeUpdate);
      player.off('volumechange', onVolumeChange);
      playerRef.current = null;
    };
  }, [activeFilm.id, playSession]);

  const togglePlay = async () => {
    const player = playerRef.current;
    if (!player) return;

    try {
      if (isPlaying) {
        await player.pause();
        setIsPlaying(false);
      } else {
        await player.play();
        setIsPlaying(true);
      }
    } catch {
      // Ignore transient player state error
    }
  };

  const toggleMute = async () => {
    const player = playerRef.current;
    if (!player) return;

    const nextMuted = !isMuted;
    wantAudioRef.current = !nextMuted;
    try {
      await player.setMuted(nextMuted);
      if (!nextMuted) {
        await player.setVolume(1);
      }
      setIsMuted(nextMuted);
    } catch {
      // Ignore mute toggle error
    }
  };

  const handleSeek = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const targetTime = Number(e.target.value);
    setCurrentTime(targetTime);
    const player = playerRef.current;
    if (!player) return;

    try {
      await player.setCurrentTime(targetTime);
    } catch {
      // Ignore seek error
    }
  };

  const toggleFullscreen = async () => {
    const container = frameRef.current;
    if (document.fullscreenElement) {
      await document.exitFullscreen().catch(() => undefined);
      return;
    }

    if (container?.requestFullscreen) {
      try {
        await container.requestFullscreen();
        return;
      } catch {
        // Fallback to Vimeo player fullscreen
      }
    }

    try {
      await playerRef.current?.requestFullscreen();
    } catch {
      // Fullscreen unavailable
    }
  };

  const handleSelectFilm = async (film: FilmItem) => {
    wantAudioRef.current = true;

    sectionRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
    });

    if (film.id === activeFilm.id && playerRef.current) {
      setIsTransitioning(true);
      try {
        await playerRef.current.setCurrentTime(0);
        await playerRef.current.setMuted(false);
        await playerRef.current.setVolume(1);
        await playerRef.current.play();
        setCurrentTime(0);
        setIsMuted(false);
        setIsPlaying(true);
      } catch {
        try {
          await playerRef.current.setMuted(true);
          await playerRef.current.play();
          setIsMuted(true);
          setIsPlaying(true);
        } catch {
          // Ignore playback error
        }
      } finally {
        window.setTimeout(() => setIsTransitioning(false), 260);
      }
      return;
    }

    setIsTransitioning(true);
    setCurrentTime(0);
    setDuration(film.durationSeconds);
    setActiveFilm(film);
    setPlaySession((prev) => prev + 1);
  };

  const shouldEmbedMuted = playSession === 0 ? 1 : 0;
  const embedSrc = `https://player.vimeo.com/video/${activeFilm.vimeoId}?h=${activeFilm.hash}&autoplay=1&muted=${shouldEmbedMuted}&loop=1&controls=0&title=0&byline=0&portrait=0&dnt=1&playsinline=1`;
  const progressPercent = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <>
      {/* Optional Theater Dimming Backdrop */}
      {isTheaterMode && (
        <div
          onClick={() => setIsTheaterMode(false)}
          className="fixed inset-0 z-40 bg-[#080C16]/85 backdrop-blur-xs transition-opacity duration-300"
          aria-hidden="true"
        />
      )}

      <section
        ref={sectionRef}
        className={`relative w-full max-w-6xl sm:max-w-7xl mx-auto px-0 sm:px-6 lg:px-8 pt-0 sm:pt-6 select-none transition-all duration-300 ${
          isTheaterMode ? 'z-50' : 'z-10'
        }`}
      >
        {/* Big Hero Video Container — Screen-wide on mobile, framed on desktop */}
        <div
          ref={frameRef}
          className="relative w-full aspect-video sm:min-h-[480px] flex items-center justify-center bg-[#060911] rounded-none border-x-0 sm:border-x border-[#38578E]/15 overflow-hidden shadow-2xl group"
        >
          <iframe
            key={`${activeFilm.id}-${playSession}`}
            ref={iframeRef}
            src={embedSrc}
            title={activeFilm.accessibleName}
            allow="autoplay; fullscreen; picture-in-picture; clipboard-write; encrypted-media"
            allowFullScreen
            className="w-full h-full border-0 pointer-events-none scale-[1.01]"
          />

          {/* Interactive Click Surface for Play/Pause */}
          <button
            type="button"
            onClick={togglePlay}
            className="absolute inset-0 z-10 w-full h-full cursor-pointer focus:outline-none"
            aria-label={isPlaying ? `Pause ${activeFilm.accessibleName}` : `Play ${activeFilm.accessibleName}`}
          />

          {/* Subtle Luxury Film Gradient Scrim */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/15 pointer-events-none z-10" />

          {/* Cinematic Curtain Crossfade Overlay */}
          <div
            className={`absolute inset-0 z-20 bg-[#060911] pointer-events-none transition-opacity duration-500 ${
              isTransitioning ? 'opacity-100' : 'opacity-0'
            }`}
          />

          {/* Center See-Through Play Overlay when Paused */}
          {!isPlaying && !isTransitioning && (
            <button
              type="button"
              onClick={togglePlay}
              className="absolute z-30 w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-black/25 hover:bg-black/35 backdrop-blur-xs flex items-center justify-center text-white/80 hover:text-white/95 transition-all duration-200 hover:scale-105 cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
              aria-label={`Play ${activeFilm.accessibleName}`}
            >
              <CenteredPlayIcon className="w-7 h-7 sm:w-8 sm:h-8" />
            </button>
          )}

          {/* Bottom Cinema Controls Bar */}
          <div className="absolute bottom-0 inset-x-0 px-3 pb-2.5 pt-8 sm:px-6 sm:pb-5 sm:pt-12 z-30 flex flex-col gap-2.5 opacity-95 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100 transition-opacity duration-200 pointer-events-none">
            {/* Scrubber Track */}
            <div className="relative w-full flex items-center pointer-events-auto group/scrubber">
              <div className="w-full h-[2px] sm:h-[3px] bg-white/25 rounded-full overflow-hidden">
                <div
                  className="h-full bg-white transition-[width] duration-150 ease-linear"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <input
                type="range"
                min={0}
                max={duration || activeFilm.durationSeconds}
                step={0.1}
                value={Math.min(currentTime, duration || activeFilm.durationSeconds)}
                onChange={handleSeek}
                aria-label="Seek film timeline"
                className="absolute inset-0 w-full h-6 -top-2.5 opacity-0 cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between gap-2 pointer-events-auto">
              <div className="flex items-center gap-2 sm:gap-3">
                <button
                  type="button"
                  onClick={togglePlay}
                  className="w-10 h-10 rounded-full bg-black/35 hover:bg-black/65 backdrop-blur-xs border border-white/25 flex items-center justify-center text-white transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
                  aria-label={isPlaying ? 'Pause' : 'Play'}
                >
                  {isPlaying ? (
                    <Pause className="w-4 h-4" />
                  ) : (
                    <CenteredPlayIcon className="w-4 h-4" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={toggleMute}
                  className="w-10 h-10 rounded-full bg-black/35 hover:bg-black/65 backdrop-blur-xs border border-white/25 flex items-center justify-center text-white transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
                  aria-label={isMuted ? 'Unmute' : 'Mute'}
                >
                  {isMuted ? (
                    <VolumeX className="w-4 h-4" />
                  ) : (
                    <Volume2 className="w-4 h-4" />
                  )}
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsTheaterMode((prev) => !prev)}
                  className="w-10 h-10 rounded-full bg-black/45 hover:bg-black/75 backdrop-blur-md border border-white/20 flex items-center justify-center text-white transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
                  aria-label={isTheaterMode ? 'Exit theater lighting' : 'Dim lights for cinema view'}
                  title={isTheaterMode ? 'Restore page lighting' : 'Cinema lighting'}
                >
                  {isTheaterMode ? (
                    <Sun className="w-4 h-4" />
                  ) : (
                    <Moon className="w-4 h-4" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={toggleFullscreen}
                  className="w-10 h-10 rounded-full bg-black/45 hover:bg-black/75 backdrop-blur-md border border-white/20 flex items-center justify-center text-white transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
                  aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
                >
                  {isFullscreen ? (
                    <Minimize className="w-4 h-4" />
                  ) : (
                    <Maximize className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Compact 2-Film Gallery Selector Underneath */}
        <div className="mt-4 sm:mt-6 px-4 sm:px-0 max-w-[340px] sm:max-w-[460px] md:max-w-[520px] mx-auto">
          <div
            className="grid grid-cols-2 gap-3 sm:gap-4"
            role="group"
            aria-label="Select film to screen"
          >
            {FILMS.map((film) => {
              const isActive = film.id === activeFilm.id;
              const thumbFailed = Boolean(failedThumbnails[film.id]);

              return (
                <button
                  key={film.id}
                  type="button"
                  onClick={() => handleSelectFilm(film)}
                  aria-pressed={isActive}
                  aria-label={`Play ${film.accessibleName}`}
                  className={`group text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38578E] focus-visible:ring-offset-4 ${
                    isTheaterMode
                      ? 'focus-visible:ring-offset-[#080C16]'
                      : 'focus-visible:ring-offset-[#fffefb]'
                  } rounded-none transition-transform duration-200 active:scale-[0.98]`}
                >
                  {/* Frameless Thumbnail */}
                  <div
                    className={`relative w-full aspect-video rounded-none overflow-hidden bg-[#0E1525] transition-all duration-200 ${
                      isActive
                        ? 'opacity-100 shadow-md'
                        : 'opacity-75 group-hover:opacity-100'
                    }`}
                  >
                    {!thumbFailed ? (
                      <img
                        src={film.thumbnailUrl}
                        alt={film.accessibleName}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedThumbnails((prev) => ({ ...prev, [film.id]: true }))
                        }
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-[#1C2A44] to-[#0B111E]" />
                    )}

                    {/* Show play button only on unselected gallery videos */}
                    {!isActive && (
                      <div className="absolute inset-0 bg-black/15 group-hover:bg-black/5 transition-colors duration-200 flex items-center justify-center">
                        <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center backdrop-blur-[2px] bg-black/20 text-white/75 group-hover:scale-105 group-hover:bg-black/35 group-hover:text-white/95 transition-all duration-200">
                          <CenteredPlayIcon className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                        </div>
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
};
