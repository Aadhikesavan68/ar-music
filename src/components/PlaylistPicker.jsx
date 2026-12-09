import { useState } from 'react';
import { Check, ListMusic, Plus } from 'lucide-react';
import { useAudioPlayer } from '../context/AudioPlayerContext';
import { PLAYLIST_COVERS } from './PlaylistDialog';

export function PlaylistPicker({ song, onCreate }) {
  const [open, setOpen] = useState(false);
  const { playlists, addSongToPlaylist } = useAudioPlayer();

  return (
    <div className="relative">
      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          setOpen((value) => !value);
        }}
        aria-label={`Add ${song.title} to a playlist`}
        aria-expanded={open}
        title="Add to playlist"
        className="rounded-full p-1.5 text-[#9b8e99] transition hover:bg-[#f7edf0] hover:text-[#d76f8b]"
      >
        <ListMusic className="h-4 w-4" />
      </button>
      {open && (
        <div
          className="absolute right-0 top-full z-40 mt-2 w-56 rounded-2xl border border-[#eee3e7] bg-[#fffdfa] p-2 shadow-[0_18px_45px_-15px_rgba(68,45,58,.28)]"
          onClick={(event) => event.stopPropagation()}
        >
          <p className="px-2.5 py-2 text-[10px] font-bold uppercase tracking-[.16em] text-[#a4959f]">Add to playlist</p>
          <div className="max-h-48 overflow-y-auto">
            {playlists.map((playlist) => {
              const added = playlist.songIds.includes(song.id);
              const coverClass = PLAYLIST_COVERS.find((cover) => cover.id === playlist.cover)?.className || PLAYLIST_COVERS[0].className;
              return (
                <button
                  key={playlist.id}
                  type="button"
                  disabled={added}
                  onClick={() => {
                    addSongToPlaylist(playlist.id, song.id);
                    setOpen(false);
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition hover:bg-[#faf2f4] disabled:cursor-default"
                >
                  <span className={`h-8 w-8 shrink-0 rounded-lg bg-gradient-to-br ${coverClass}`} />
                  <span className="min-w-0 flex-1 truncate text-xs font-semibold text-[#514751]">{playlist.name}</span>
                  {added && <Check className="h-4 w-4 shrink-0 text-emerald-600" />}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onCreate(song.id);
            }}
            className="mt-1 flex w-full items-center gap-2 rounded-xl px-2.5 py-2.5 text-left text-xs font-bold text-[#d76f8b] transition hover:bg-[#faf2f4]"
          >
            <Plus className="h-4 w-4" /> Create new playlist
          </button>
        </div>
      )}
    </div>
  );
}
