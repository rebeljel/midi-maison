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
  const [activeFilmId, setActiveFilmId] = useState<string>(FILMS[0].id);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [isMuted, setIsMuted] = useState<boolean>(true);
  const [isTheaterMode, setIsTheaterMode] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(FILMS[0].durationSeconds);
  const [failedThumbnails, setFailedThumbnails] = useState<Record<string, boolean>>({});

  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const iframeRefs = useRef<Record<string, HTMLIFrameElement | null>>({});
  const playersRef = useRef<Record<string, Player>>({});
  const readyPromisesRef = useRef<Record<string, Promise<void>>>({});
  const activeFilmIdRef = useRef<string>(FILMS[0].id);
  const selectionSeqRef = useRef<number>(0);

  const activeFilm = FILMS.find((f) => f.id === activeFilmId) ?? FILMS[0];

  useEffect(() => {
    activeFilmIdRef.current = activeFilmId;
  }, [activeFilmId]);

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
    let unmounted = false;
    const cleanups: Array<() => void> = [];

    FILMS.forEach((film, index) => {
      const iframe = iframeRefs.current[film.id];
      if (!iframe) return;

      const player = new Player(iframe);
      playersRef.current[film.id] = player;

      const onPlay = () => {
        if (unmounted || activeFilmIdRef.current !== film.id) return;
        setIsPlaying(true);
      };

      const onPause = () => {
        if (unmounted || activeFilmIdRef.current !== film.id) return;
        setIsPlaying(false);
      };

      const onTimeUpdate = (data: { seconds: number; duration: number }) => {
        if (unmounted || activeFilmIdRef.current !== film.id) return;
        setCurrentTime(data.seconds);
        if (data.duration > 0) {
          setDuration(data.duration);
        }
      };

      const onVolumeChange = (data: { muted?: boolean; volume: number }) => {
        if (unmounted || activeFilmIdRef.current !== film.id) return;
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

      const readyPromise = player
        .ready()
        .then(async () => {
          if (unmounted) return;

          if (index === 0 && activeFilmIdRef.current === film.id) {
            try {
              const d = await player.getDuration();
              if (!unmounted && d > 0) setDuration(d);
            } catch {
              // Ignore duration query error
            }
            try {
              await player.setMuted(true);
              await player.play();
              if (!unmounted && activeFilmIdRef.current === film.id) {
                setIsMuted(true);
                setIsPlaying(true);
              }
            } catch {
              if (!unmounted && activeFilmIdRef.current === film.id) {
                setIsPlaying(false);
              }
            }
          }
        })
        .catch(() => undefined);

      readyPromisesRef.current[film.id] = readyPromise;

      cleanups.push(() => {
        player.off('play', onPlay);
        player.off('pause', onPause);
        player.off('timeupdate', onTimeUpdate);
        player.off('volumechange', onVolumeChange);
      });
    });

    return () => {
      unmounted = true;
      cleanups.forEach((fn) => fn());
      playersRef.current = {};
      readyPromisesRef.current = {};
    };
  }, []);

  const togglePlay = async () => {
    const player = playersRef.current[activeFilmIdRef.current];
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
    const player = playersRef.current[activeFilmIdRef.current];
    if (!player) return;

    const nextMuted = !isMuted;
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
    const player = playersRef.current[activeFilmIdRef.current];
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
      await playersRef.current[activeFilmIdRef.current]?.requestFullscreen();
    } catch {
      // Fullscreen unavailable
    }
  };

  const handleSelectFilm = async (film: FilmItem) => {
    const seq = ++selectionSeqRef.current;
    const previousFilmId = activeFilmIdRef.current;

    activeFilmIdRef.current = film.id;
    setActiveFilmId(film.id);
    setCurrentTime(0);

    sectionRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
    });

    // Pause the previously active film so audio never overlaps
    if (previousFilmId && previousFilmId !== film.id) {
      const prevPlayer = playersRef.current[previousFilmId];
      if (prevPlayer) {
        prevPlayer.pause().catch(() => undefined);
      }
    }

    const nextPlayer = playersRef.current[film.id];
    if (!nextPlayer) return;

    const ready = readyPromisesRef.current[film.id];
    if (ready) {
      await ready;
    }
    if (selectionSeqRef.current !== seq) return;

    try {
      await nextPlayer.setMuted(false);
      await nextPlayer.setVolume(1);
      await nextPlayer.play();
      if (selectionSeqRef.current === seq) {
        setIsMuted(false);
        setIsPlaying(true);
      }
    } catch {
      try {
        await nextPlayer.setMuted(true);
        await nextPlayer.play();
        if (selectionSeqRef.current === seq) {
          setIsMuted(true);
          setIsPlaying(true);
        }
      } catch {
        if (selectionSeqRef.current === seq) {
          setIsPlaying(false);
        }
      }
    }

    if (selectionSeqRef.current !== seq) return;

    nextPlayer
      .getCurrentTime()
      .then((currentPos) => {
        if (selectionSeqRef.current === seq && currentPos > 0.5) {
          return nextPlayer.setCurrentTime(0);
        }
      })
      .catch(() => undefined);

    nextPlayer
      .getDuration()
      .then((d) => {
        if (selectionSeqRef.current === seq) {
          setDuration(d > 0 ? d : film.durationSeconds);
        }
      })
      .catch(() => {
        if (selectionSeqRef.current === seq) {
          setDuration(film.durationSeconds);
        }
      });
  };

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
          {/* Persistent dual Vimeo iframes — crossfade cleanly with zero reload or black screen */}
          {FILMS.map((film, index) => {
            const isActive = film.id === activeFilmId;
            const embedSrc = `https://player.vimeo.com/video/${film.vimeoId}?h=${film.hash}&autoplay=${index === 0 ? 1 : 0}&muted=1&loop=1&controls=0&title=0&byline=0&portrait=0&dnt=1&playsinline=1`;

            return (
              <iframe
                key={film.id}
                ref={(el) => {
                  iframeRefs.current[film.id] = el;
                }}
                src={embedSrc}
                title={film.accessibleName}
                allow="autoplay; fullscreen; picture-in-picture; clipboard-write; encrypted-media"
                allowFullScreen
                className={`absolute inset-0 w-full h-full border-0 pointer-events-none scale-[1.01] transition-opacity duration-300 ${
                  isActive ? 'opacity-100 z-[2]' : 'opacity-0 z-[1]'
                }`}
              />
            );
          })}

          {/* Interactive Click Surface for Play/Pause */}
          <button
            type="button"
            onClick={togglePlay}
            className="absolute inset-0 z-10 w-full h-full cursor-pointer focus:outline-none"
            aria-label={
              isPlaying
                ? `Pause ${activeFilm.accessibleName}`
                : `Play ${activeFilm.accessibleName}`
            }
          />

          {/* Subtle Luxury Film Gradient Scrim */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/15 pointer-events-none z-10" />

          {/* Center See-Through Play Overlay when Paused */}
          {!isPlaying && (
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
              const isActive = film.id === activeFilmId;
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
                  {/* Frameless Square-Cornered Thumbnail */}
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
