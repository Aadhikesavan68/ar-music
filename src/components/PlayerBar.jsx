import {
  AlertCircle,
  Heart,
  Loader2,
  Pause,
  Play,
  Repeat,
  Repeat1,
  RotateCcw,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume1,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useAudioPlayer } from '../context/AudioPlayerContext';
import { formatTime } from '../utils/formatTime';
import { AlbumArt } from './AlbumArt';

export function PlayerBar() {
  const {
    currentSong,
    isPlaying,
    isLoading,
    currentTime,
    duration,
    volume,
    isMuted,
    isShuffle,
    repeatMode,
    error,
    togglePlayPause,
    playSong,
    playNext,
    playPrevious,
    seek,
    setSeeking,
    setVolume,
    toggleMute,
    toggleShuffle,
    cycleRepeat,
    toggleFavorite,
    isFavorite,
    dismissError,
  } = useAudioPlayer();

  const liked = currentSong ? isFavorite(currentSong.id) : false;
  const effectiveVolume = isMuted ? 0 : volume;
  const progressPercent = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
  const volumePercent = Math.round(effectiveVolume * 100);

  const VolumeIcon =
    effectiveVolume === 0 ? VolumeX : effectiveVolume < 0.5 ? Volume1 : Volume2;

  return (
    <footer className="relative z-30 border-t border-white/[0.08] bg-[#090a10]/90 backdrop-blur-2xl px-3 py-2.5 sm:px-6 sm:py-3.5 shadow-[0_-16px_48px_-16px_rgba(0,0,0,0.9)]">
      {/* Subtle purple hairline top accent */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-purple-500/40 to-transparent" />

      {/* Graceful Error Banner */}
      {error && (
        <div
          role="alert"
          className="mb-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-200 backdrop-blur-md"
        >
          <div className="flex items-center gap-2 min-w-0">
            <AlertCircle className="h-4 w-4 shrink-0 text-red-400" />
            <span className="truncate">{error}</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => playSong(currentSong)}
              className="inline-flex items-center gap-1 rounded-lg bg-red-500/20 px-2.5 py-1 font-semibold text-red-100 hover:bg-red-500/30 transition-colors"
            >
              <RotateCcw className="h-3 w-3" />
              Retry
            </button>
            <button
              type="button"
              onClick={playNext}
              className="rounded-lg bg-white/10 px-2.5 py-1 font-semibold text-white hover:bg-white/20 transition-colors"
            >
              Skip
            </button>
            <button
              type="button"
              onClick={dismissError}
              aria-label="Dismiss error"
              className="rounded-lg p-1 text-zinc-400 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      <div className="mx-auto flex max-w-screen-2xl flex-col gap-2 md:grid md:grid-cols-[minmax(190px,1fr)_minmax(320px,1.5fr)_minmax(190px,1fr)] md:items-center md:gap-6">
        {/* Left: Now Playing Info + Mobile Primary Controls */}
        <div className="flex items-center justify-between gap-3 min-w-0">
          <div className="flex items-center gap-3.5 min-w-0">
            <AlbumArt
              song={currentSong}
              size="sm"
              isPlaying={isPlaying}
              showTitle={false}
              className="shrink-0 ring-1 ring-white/15"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="truncate text-sm font-bold tracking-tight text-white">
                  {currentSong?.title}
                </p>
                {isLoading && (
                  <span className="hidden sm:inline-block rounded-full border border-purple-400/30 bg-purple-500/15 px-2 py-0.5 text-[10px] font-semibold text-purple-200">
                    Loading
                  </span>
                )}
              </div>
              <p className="truncate text-xs text-zinc-400">
                {currentSong?.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => currentSong && toggleFavorite(currentSong.id)}
              aria-label={liked ? 'Remove from favorites' : 'Add to favorites'}
              className={`rounded-full p-2 transition-all hover:scale-110 ${
                liked ? 'text-purple-400' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Heart className={`h-4 w-4 ${liked ? 'fill-purple-400' : ''}`} />
            </button>

            {/* Quick Mobile Play/Next */}
            <div className="flex items-center gap-1 md:hidden">
              <button
                type="button"
                onClick={playPrevious}
                aria-label="Previous track"
                className="rounded-full p-2 text-zinc-300 hover:text-white"
              >
                <SkipBack className="h-4 w-4 fill-current" />
              </button>
              <button
                type="button"
                onClick={togglePlayPause}
                aria-label={isPlaying ? 'Pause' : 'Play'}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-zinc-950 shadow-[0_4px_16px_rgba(168,85,247,0.4)] transition-transform active:scale-95"
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : isPlaying ? (
                  <Pause className="h-4 w-4 fill-current" />
                ) : (
                  <Play className="h-4 w-4 fill-current ml-0.5" />
                )}
              </button>
              <button
                type="button"
                onClick={playNext}
                aria-label="Next track"
                className="rounded-full p-2 text-zinc-300 hover:text-white"
              >
                <SkipForward className="h-4 w-4 fill-current" />
              </button>
            </div>
          </div>
        </div>

        {/* Center: Playback Controls + Seek Bar */}
        <div className="flex flex-col items-center gap-1.5 w-full">
          <div className="flex items-center justify-center gap-4 sm:gap-5">
            <button
              type="button"
              onClick={toggleShuffle}
              aria-label={isShuffle ? 'Disable shuffle' : 'Enable shuffle'}
              aria-pressed={isShuffle}
              title={isShuffle ? 'Shuffle: On' : 'Shuffle: Off'}
              className={`relative rounded-full p-1.5 transition-colors ${
                isShuffle
                  ? 'text-purple-400'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Shuffle className="h-4 w-4" />
              {isShuffle && (
                <span className="absolute -bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-purple-400 shadow-[0_0_8px_#a855f7]" />
              )}
            </button>

            <button
              type="button"
              onClick={playPrevious}
              aria-label="Previous song"
              className="hidden md:inline-flex rounded-full p-1.5 text-zinc-300 transition-colors hover:text-white active:scale-95"
            >
              <SkipBack className="h-5 w-5 fill-current" />
            </button>

            <button
              type="button"
              onClick={togglePlayPause}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              className="hidden md:flex h-10 w-10 items-center justify-center rounded-full bg-white text-zinc-950 shadow-[0_0_24px_-4px_rgba(168,85,247,0.6)] transition-all hover:scale-105 hover:bg-purple-400 hover:text-white active:scale-95"
            >
              {isLoading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : isPlaying ? (
                <Pause className="h-5 w-5 fill-current" />
              ) : (
                <Play className="h-5 w-5 fill-current ml-0.5" />
              )}
            </button>

            <button
              type="button"
              onClick={playNext}
              aria-label="Next song"
              className="hidden md:inline-flex rounded-full p-1.5 text-zinc-300 transition-colors hover:text-white active:scale-95"
            >
              <SkipForward className="h-5 w-5 fill-current" />
            </button>

            <button
              type="button"
              onClick={cycleRepeat}
              aria-label={`Repeat mode: ${repeatMode}`}
              title={`Repeat: ${repeatMode === 'off' ? 'Off' : repeatMode === 'all' ? 'All' : 'One'}`}
              className={`relative rounded-full p-1.5 transition-colors ${
                repeatMode !== 'off'
                  ? 'text-purple-400'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              {repeatMode === 'one' ? (
                <Repeat1 className="h-4 w-4" />
              ) : (
                <Repeat className="h-4 w-4" />
              )}
              {repeatMode !== 'off' && (
                <span className="absolute -bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-purple-400 shadow-[0_0_8px_#a855f7]" />
              )}
            </button>
          </div>

          {/* Seek bar */}
          <div className="flex w-full max-w-xl items-center gap-2.5 text-[11px] font-medium tabular-nums text-zinc-400">
            <span className="w-9 text-right">{formatTime(currentTime)}</span>

            <div className="slider-group relative flex h-4 flex-1 items-center">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-purple-500 via-violet-400 to-fuchsia-400 transition-[width] duration-75"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <input
                type="range"
                min={0}
                max={duration || 0}
                step={0.1}
                value={Math.min(currentTime, duration || 0)}
                aria-label="Seek audio position"
                onMouseDown={() => setSeeking(true)}
                onMouseUp={() => setSeeking(false)}
                onPointerDown={() => setSeeking(true)}
                onPointerUp={() => setSeeking(false)}
                onTouchStart={() => setSeeking(true)}
                onTouchEnd={() => setSeeking(false)}
                onBlur={() => setSeeking(false)}
                onChange={(e) => seek(Number(e.target.value))}
                className="ar-slider absolute inset-0 h-full w-full"
              />
            </div>

            <span className="w-9">{formatTime(duration)}</span>
          </div>
        </div>

        {/* Right: Volume Controls */}
        <div className="hidden md:flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={toggleMute}
            aria-label={isMuted || volume === 0 ? 'Unmute' : 'Mute'}
            className="rounded-full p-1.5 text-zinc-400 transition-colors hover:text-white"
          >
            <VolumeIcon className="h-4 w-4" />
          </button>

          <div className="slider-group relative flex h-4 w-28 items-center">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-purple-500 to-violet-400"
                style={{ width: `${volumePercent}%` }}
              />
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={effectiveVolume}
              aria-label="Volume"
              onChange={(e) => setVolume(Number(e.target.value))}
              className="ar-slider absolute inset-0 h-full w-full"
            />
          </div>

          <span className="w-8 text-right text-[11px] font-medium tabular-nums text-zinc-500">
            {volumePercent}%
          </span>
        </div>
      </div>
    </footer>
  );
}
