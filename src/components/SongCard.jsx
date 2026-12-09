import { Heart, Loader2, Pause, Play } from 'lucide-react';
import { useAudioPlayer } from '../context/AudioPlayerContext';
import { AlbumArt } from './AlbumArt';
import { PlaylistPicker } from './PlaylistPicker';

export function SongCard({ song, index, onCreatePlaylist }) {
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
    <article
      className={`group rounded-[22px] border p-3.5 transition-all duration-300 ${
        isActive
          ? 'border-rose-200 bg-white shadow-[0_16px_38px_-24px_rgba(212,119,155,.45)]'
          : 'border-[#f0e7e6] bg-white/80 hover:-translate-y-1 hover:border-rose-200 hover:shadow-[0_18px_38px_-24px_rgba(103,71,87,.3)]'
      }`}
    >
      <div className="relative">
        <AlbumArt song={song} size="md" isPlaying={isCurrentlyPlaying} className="transition-transform duration-300 group-hover:scale-[1.015]" />
        <button
          type="button"
          onClick={() => selectOrToggleSong(song)}
          aria-label={`${isCurrentlyPlaying ? 'Pause' : 'Play'} ${song.title}`}
          className="absolute bottom-3 right-3 flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#563b4b] shadow-[0_8px_24px_rgba(64,39,55,.24)] ring-1 ring-white/80 transition hover:scale-105 hover:text-[#ce6d88] active:scale-95"
        >
          {isCurrentlyLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : isCurrentlyPlaying ? <Pause className="h-5 w-5 fill-current" /> : <Play className="ml-0.5 h-5 w-5 fill-current" />}
        </button>
      </div>

      <div className="mt-3.5 flex items-start justify-between gap-2 px-0.5">
        <button type="button" onClick={() => selectOrToggleSong(song)} className="min-w-0 text-left">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold tabular-nums text-[#b3a5ae]">{String(index + 1).padStart(2, '0')}</span>
            <h3 className={`truncate text-sm font-bold tracking-tight ${isActive ? 'text-[#cc6b87]' : 'text-[#3e343d]'}`}>{song.title}</h3>
          </div>
          <p className="mt-0.5 truncate text-xs text-[#948792]">{song.subtitle}</p>
        </button>

        <div className="flex shrink-0 items-center gap-0.5">
          <PlaylistPicker song={song} onCreate={onCreatePlaylist} />
          <button
            type="button"
            onClick={() => toggleFavorite(song.id)}
            aria-label={liked ? `Remove ${song.title} from favorites` : `Add ${song.title} to favorites`}
            className={`rounded-full p-1.5 transition hover:scale-110 ${liked ? 'text-rose-500' : 'text-[#b3a5ae] hover:text-rose-500'}`}
          >
            <Heart className={`h-4 w-4 ${liked ? 'fill-rose-400' : ''}`} />
          </button>
        </div>
      </div>
    </article>
  );
}
