import { Heart, Loader2, Pause, Play, X } from 'lucide-react';
import { useAudioPlayer } from '../context/AudioPlayerContext';
import { formatTime } from '../utils/formatTime';
import { AlbumArt } from './AlbumArt';
import { PlaylistPicker } from './PlaylistPicker';

export function SongRow({ song, index, onCreatePlaylist, onRemove, onSelect }) {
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
  const liked = isFavorite(song.id);
  const handleSelect = () => {
    if (onSelect) onSelect(song);
    else selectOrToggleSong(song);
  };

  return (
    <div className={`group grid grid-cols-[32px_1fr_auto] items-center gap-2 rounded-xl border px-2.5 py-2 transition sm:grid-cols-[40px_1fr_125px_112px] sm:gap-3 ${
      isActive ? 'border-rose-100 bg-[#fff7f8]' : 'border-transparent hover:bg-[#fbf6f4]'
    }`}>
      <button type="button" onClick={handleSelect} aria-label={`${isCurrentlyPlaying ? 'Pause' : 'Play'} ${song.title}`} className="flex h-8 w-8 items-center justify-center rounded-lg text-[#aa9aa5] hover:bg-white hover:text-[#ce6d88]">
        {isLoading && isActive ? <Loader2 className="h-4 w-4 animate-spin" /> : isCurrentlyPlaying ? <Pause className="h-4 w-4 fill-current" /> : <Play className="h-4 w-4 fill-current" />}
      </button>

      <button type="button" onClick={handleSelect} className="flex min-w-0 items-center gap-2.5 text-left">
        <AlbumArt song={song} size="xs" isPlaying={isCurrentlyPlaying} showTitle={false} />
        <span className="min-w-0">
          <span className={`block truncate text-sm font-semibold ${isActive ? 'text-[#cb6d88]' : 'text-[#443b43]'}`}>{song.title}</span>
          <span className="block truncate text-xs text-[#9b8e98]">{song.subtitle}</span>
        </span>
      </button>

      <span className="hidden text-xs font-medium text-[#a1939d] sm:block">{song.tag}</span>

      <div className="flex items-center justify-end gap-0.5">
        <PlaylistPicker song={song} onCreate={onCreatePlaylist} />
        <button
          type="button"
          onClick={() => onRemove ? onRemove(song.id) : toggleFavorite(song.id)}
          aria-label={onRemove ? `Remove ${song.title} from playlist` : liked ? `Remove ${song.title} from favorites` : `Add ${song.title} to favorites`}
          className={`rounded-full p-1.5 transition hover:text-rose-500 ${onRemove ? 'text-[#aa9aa5]' : liked ? 'text-rose-500' : 'text-[#b5a8b0]'}`}
        >
          {onRemove ? <X className="h-4 w-4" /> : <Heart className={`h-4 w-4 ${liked ? 'fill-rose-400' : ''}`} />}
        </button>
        <span className="w-10 text-right text-xs tabular-nums text-[#a1939d]">
          {durationsById[song.id] ? formatTime(durationsById[song.id]) : 'MP3'}
        </span>
      </div>
    </div>
  );
}
