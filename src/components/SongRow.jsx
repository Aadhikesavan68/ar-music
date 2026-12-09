import { Heart, Loader2, Pause, Play } from 'lucide-react';
import { useAudioPlayer } from '../context/AudioPlayerContext';
import { formatTime } from '../utils/formatTime';
import { AlbumArt } from './AlbumArt';
import { EqualizerBars } from './EqualizerBars';

export function SongRow({ song, index }) {
  const {
    currentSong,
    isPlaying,
    isLoading,
    durationsById,
    selectOrToggleSong,
    toggleFavorite,
    isFavorite,
  } = useAudioPlayer();

  const isActive = currentSong?.id === song.id;
  const isCurrentlyPlaying = isActive && isPlaying;
  const isCurrentlyLoading = isActive && isLoading;
  const liked = isFavorite(song.id);
  const trackDuration = durationsById[song.id];

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => selectOrToggleSong(song)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectOrToggleSong(song);
        }
      }}
      aria-label={`${isCurrentlyPlaying ? 'Pause' : 'Play'} ${song.title}`}
      className={`group grid grid-cols-[28px_1fr_auto] sm:grid-cols-[38px_1fr_130px_92px] items-center gap-3 sm:gap-4 rounded-xl px-3 py-2.5 transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 ${
        isActive
          ? 'border border-purple-400/25 bg-gradient-to-r from-purple-500/[0.14] via-violet-500/[0.06] to-transparent'
          : 'border border-transparent hover:bg-white/[0.04]'
      }`}
    >
      {/* Index / Play indicator */}
      <div className="flex items-center justify-center text-sm font-medium">
        {isCurrentlyLoading ? (
          <Loader2 className="h-4 w-4 animate-spin text-purple-400" />
        ) : isCurrentlyPlaying ? (
          <>
            <span className="group-hover:hidden">
              <EqualizerBars className="h-4 w-4" />
            </span>
            <Pause className="hidden h-4 w-4 fill-purple-300 text-purple-300 group-hover:block" />
          </>
        ) : (
          <>
            <span
              className={`tabular-nums group-hover:hidden ${
                isActive ? 'text-purple-300 font-semibold' : 'text-zinc-500'
              }`}
            >
              {String(index + 1).padStart(2, '0')}
            </span>
            <Play className="hidden h-4 w-4 fill-white text-white group-hover:block" />
          </>
        )}
      </div>

      {/* Cover + Title */}
      <div className="flex min-w-0 items-center gap-3">
        <AlbumArt
          song={song}
          size="xs"
          isPlaying={isCurrentlyPlaying}
          showTitle={false}
        />
        <div className="min-w-0">
          <p
            className={`truncate text-sm font-semibold transition-colors ${
              isActive ? 'text-purple-300' : 'text-zinc-100 group-hover:text-white'
            }`}
          >
            {song.title}
          </p>
          <p className="truncate text-xs text-zinc-400">{song.subtitle}</p>
        </div>
      </div>

      {/* Mood / Tag */}
      <div className="hidden sm:flex items-center">
        <span
          className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
            isActive
              ? 'border-purple-400/30 bg-purple-500/15 text-purple-200'
              : 'border-white/[0.06] bg-white/[0.03] text-zinc-400'
          }`}
        >
          {song.tag}
        </span>
      </div>

      {/* Actions + Duration */}
      <div className="flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleFavorite(song.id);
          }}
          aria-label={
            liked ? `Remove ${song.title} from favorites` : `Add ${song.title} to favorites`
          }
          className={`rounded-full p-1.5 transition-all hover:scale-110 ${
            liked
              ? 'text-purple-400'
              : 'text-zinc-500 opacity-100 sm:opacity-0 group-hover:opacity-100 hover:text-white'
          }`}
        >
          <Heart className={`h-4 w-4 ${liked ? 'fill-purple-400' : ''}`} />
        </button>

        <span className="w-10 text-right text-xs tabular-nums text-zinc-400">
          {trackDuration ? formatTime(trackDuration) : 'MP3'}
        </span>
      </div>
    </div>
  );
}
