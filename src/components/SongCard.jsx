import { Heart, Loader2, Pause, Play } from 'lucide-react';
import { useAudioPlayer } from '../context/AudioPlayerContext';
import { AlbumArt } from './AlbumArt';

export function SongCard({ song, index }) {
  const {
    currentSong,
    isPlaying,
    isLoading,
    selectOrToggleSong,
    toggleFavorite,
    isFavorite,
  } = useAudioPlayer();

  const isActive = currentSong?.id === song.id;
  const isCurrentlyPlaying = isActive && isPlaying;
  const isCurrentlyLoading = isActive && isLoading;
  const liked = isFavorite(song.id);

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
      className={`group relative flex flex-col rounded-2xl p-3.5 transition-all duration-300 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 ${
        isActive
          ? 'border border-purple-400/40 bg-gradient-to-b from-purple-500/[0.14] via-violet-500/[0.06] to-white/[0.02] shadow-[0_20px_45px_-18px_rgba(168,85,247,0.45)]'
          : 'border border-white/[0.07] bg-white/[0.025] hover:border-purple-400/25 hover:bg-white/[0.055] hover:-translate-y-1 hover:shadow-[0_20px_40px_-20px_rgba(139,92,246,0.35)]'
      }`}
    >
      {/* Album Art with floating glass/glow play button */}
      <div className="relative">
        <AlbumArt
          song={song}
          size="md"
          isPlaying={isCurrentlyPlaying}
          className="transition-transform duration-300 group-hover:scale-[1.02]"
        />

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            selectOrToggleSong(song);
          }}
          aria-label={`${isCurrentlyPlaying ? 'Pause' : 'Play'} ${song.title}`}
          className={`absolute bottom-3 right-3 flex h-11 w-11 items-center justify-center rounded-full bg-white text-zinc-950 shadow-[0_8px_24px_rgba(139,92,246,0.45)] ring-1 ring-white/50 transition-all duration-300 hover:scale-105 hover:bg-purple-400 hover:text-white active:scale-95 ${
            isActive
              ? 'opacity-100 translate-y-0'
              : 'opacity-100 sm:opacity-0 sm:translate-y-2 group-hover:opacity-100 group-hover:translate-y-0'
          }`}
        >
          {isCurrentlyLoading ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : isCurrentlyPlaying ? (
            <Pause className="h-5 w-5 fill-current" />
          ) : (
            <Play className="h-5 w-5 fill-current ml-0.5" />
          )}
        </button>
      </div>

      {/* Metadata & Favorite */}
      <div className="mt-3.5 flex items-start justify-between gap-2 px-0.5">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold tabular-nums text-zinc-500">
              {String(index + 1).padStart(2, '0')}
            </span>
            <h3
              className={`truncate text-sm sm:text-[15px] font-bold tracking-tight transition-colors ${
                isActive ? 'text-purple-300' : 'text-white group-hover:text-purple-200'
              }`}
            >
              {song.title}
            </h3>
          </div>
          <p className="mt-0.5 truncate text-xs text-zinc-400">{song.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleFavorite(song.id);
          }}
          aria-label={
            liked ? `Remove ${song.title} from favorites` : `Add ${song.title} to favorites`
          }
          className={`shrink-0 rounded-full p-1.5 transition-all hover:scale-110 ${
            liked
              ? 'text-purple-400 hover:text-purple-300'
              : 'text-zinc-500 hover:text-white'
          }`}
        >
          <Heart className={`h-4 w-4 ${liked ? 'fill-purple-400' : ''}`} />
        </button>
      </div>
    </div>
  );
}
