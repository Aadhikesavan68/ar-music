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
    retryCurrentSong,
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
  const VolumeIcon = effectiveVolume === 0 ? VolumeX : effectiveVolume < 0.5 ? Volume1 : Volume2;

  return (
    <footer className="relative z-30 border-t border-[#eee2e5] bg-[#fffdfa]/95 px-3 py-2.5 shadow-[0_-12px_35px_-24px_rgba(74,49,66,.28)] backdrop-blur-xl sm:px-6 sm:py-3">
      {error && (
        <div role="alert" className="mx-auto mb-2 flex max-w-screen-2xl flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
          <div className="flex min-w-0 items-center gap-2"><AlertCircle className="h-4 w-4 shrink-0 text-rose-500" /><span className="truncate">{error}</span></div>
          <div className="flex shrink-0 items-center gap-2">
            <button type="button" onClick={retryCurrentSong} className="inline-flex items-center gap-1 rounded-lg bg-rose-100 px-2.5 py-1 font-semibold hover:bg-rose-200"><RotateCcw className="h-3 w-3" />Retry</button>
            <button type="button" onClick={playNext} className="rounded-lg bg-white px-2.5 py-1 font-semibold hover:bg-rose-100">Skip</button>
            <button type="button" onClick={dismissError} aria-label="Dismiss error" className="rounded-lg p-1 text-rose-500"><X className="h-3.5 w-3.5" /></button>
          </div>
        </div>
      )}

      <div className="mx-auto grid max-w-screen-2xl grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1.5 md:grid-cols-[minmax(190px,1fr)_minmax(320px,1.5fr)_minmax(180px,1fr)] md:gap-6">
        <div className="flex min-w-0 items-center gap-2.5">
          <AlbumArt song={currentSong} size="sm" isPlaying={isPlaying} showTitle={false} className="shrink-0 shadow-sm" />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <p className="truncate text-xs font-bold text-[#493e48] sm:text-sm">{currentSong?.title}</p>
              {isLoading && <span className="hidden rounded-full bg-[#f7edf0] px-2 py-0.5 text-[9px] font-semibold text-[#c8788e] sm:inline">Loading</span>}
            </div>
            <p className="truncate text-[10px] text-[#9b8d97] sm:text-xs">{currentSong?.subtitle}</p>
          </div>
          <button type="button" onClick={() => currentSong && toggleFavorite(currentSong.id)} aria-label={liked ? 'Remove from favorites' : 'Add to favorites'} className={`ml-auto rounded-full p-1.5 transition hover:scale-110 ${liked ? 'text-rose-500' : 'text-[#b2a4ad] hover:text-rose-500'}`}>
            <Heart className={`h-4 w-4 ${liked ? 'fill-rose-400' : ''}`} />
          </button>
        </div>

        <div className="col-span-2 row-start-2 flex w-full flex-col items-center gap-1 md:col-span-1 md:row-auto">
          <div className="flex items-center justify-center gap-3 sm:gap-5">
            <button type="button" onClick={toggleShuffle} aria-label={isShuffle ? 'Disable shuffle' : 'Enable shuffle'} aria-pressed={isShuffle} title={isShuffle ? 'Shuffle on' : 'Shuffle off'} className={`rounded-full p-1.5 transition ${isShuffle ? 'text-[#c8788e]' : 'text-[#aaa0a8] hover:text-[#5f505b]'}`}>
              <Shuffle className="h-4 w-4" />
            </button>
            <button type="button" onClick={playPrevious} aria-label="Previous song" className="rounded-full p-1.5 text-[#756873] transition hover:text-[#c8788e] active:scale-95"><SkipBack className="h-4 w-4 fill-current" /></button>
            <button type="button" onClick={togglePlayPause} aria-label={isPlaying ? 'Pause' : 'Play'} className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#e28b9c] to-[#b990d5] text-white shadow-[0_6px_18px_-7px_rgba(193,112,151,.65)] transition hover:scale-105 active:scale-95">
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : isPlaying ? <Pause className="h-4 w-4 fill-current" /> : <Play className="ml-0.5 h-4 w-4 fill-current" />}
            </button>
            <button type="button" onClick={playNext} aria-label="Next song" className="rounded-full p-1.5 text-[#756873] transition hover:text-[#c8788e] active:scale-95"><SkipForward className="h-4 w-4 fill-current" /></button>
            <button type="button" onClick={cycleRepeat} aria-label={`Repeat mode: ${repeatMode}`} title={`Repeat: ${repeatMode}`} className={`relative rounded-full p-1.5 transition ${repeatMode !== 'off' ? 'text-[#c8788e]' : 'text-[#aaa0a8] hover:text-[#5f505b]'}`}>
              {repeatMode === 'one' ? <Repeat1 className="h-4 w-4" /> : <Repeat className="h-4 w-4" />}
              {repeatMode !== 'off' && <span className="absolute -bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-[#d98296]" />}
            </button>
          </div>
          <div className="flex w-full max-w-xl items-center gap-2 text-[10px] font-medium tabular-nums text-[#9e919a]">
            <span className="w-8 text-right">{formatTime(currentTime)}</span>
            <div className="slider-group relative flex h-4 flex-1 items-center">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#eee6e7]"><div className="h-full rounded-full bg-gradient-to-r from-[#e28b9c] via-[#d28bb1] to-[#aa9cde] transition-[width] duration-75" style={{ width: `${progressPercent}%` }} /></div>
              <input type="range" min={0} max={duration || 0} step={0.1} value={Math.min(currentTime, duration || 0)} aria-label="Seek audio position" onMouseDown={() => setSeeking(true)} onMouseUp={() => setSeeking(false)} onPointerDown={() => setSeeking(true)} onPointerUp={() => setSeeking(false)} onTouchStart={() => setSeeking(true)} onTouchEnd={() => setSeeking(false)} onBlur={() => setSeeking(false)} onChange={(event) => seek(Number(event.target.value))} className="ar-slider absolute inset-0 h-full w-full" />
            </div>
            <span className="w-8">{formatTime(duration)}</span>
          </div>
        </div>

        <div className="hidden items-center justify-end gap-2.5 md:flex">
          <button type="button" onClick={toggleMute} aria-label={isMuted || volume === 0 ? 'Unmute' : 'Mute'} className="rounded-full p-1.5 text-[#9f919b] transition hover:text-[#5f505b]"><VolumeIcon className="h-4 w-4" /></button>
          <div className="slider-group relative flex h-4 w-24 items-center">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#eee6e7]"><div className="h-full rounded-full bg-gradient-to-r from-[#e28b9c] to-[#b190d2]" style={{ width: `${volumePercent}%` }} /></div>
            <input type="range" min={0} max={1} step={0.01} value={effectiveVolume} aria-label="Volume" onChange={(event) => setVolume(Number(event.target.value))} className="ar-slider absolute inset-0 h-full w-full" />
          </div>
          <span className="w-8 text-right text-[10px] font-medium tabular-nums text-[#a597a0]">{volumePercent}%</span>
        </div>
      </div>
    </footer>
  );
}
