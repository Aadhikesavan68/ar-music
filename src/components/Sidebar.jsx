import { Heart, Home, Library, ListMusic, Search } from 'lucide-react';
import { useAudioPlayer } from '../context/AudioPlayerContext';
import { BrandLogo } from './BrandLogo';
import { EqualizerBars } from './EqualizerBars';
import { PLAYLIST_COVERS } from './PlaylistDialog';

const NAV_ITEMS = [
  { id: 'home', label: 'Discover', icon: Home },
  { id: 'search', label: 'Search', icon: Search },
  { id: 'favorites', label: 'Liked songs', icon: Heart },
  { id: 'playlists', label: 'Playlists', icon: ListMusic },
];

export function Sidebar({ activeView, onNavigate }) {
  const { songs, favorites, playlists, currentSong, isPlaying, playSong } = useAudioPlayer();

  return (
    <aside className="hidden w-64 shrink-0 flex-col gap-3 p-3 pr-0 select-none lg:flex">
      <div className="rounded-[24px] border border-white/80 bg-[#fffdfa]/90 p-5 shadow-[0_12px_35px_-24px_rgba(74,49,66,.32)]">
        <button type="button" onClick={() => onNavigate('home')} className="mb-6 block w-full text-left transition hover:opacity-85">
          <BrandLogo />
        </button>
        <nav aria-label="Primary navigation" className="space-y-1">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activeView === id || (id === 'playlists' && activeView === 'playlist-detail');
            return (
              <button
                key={id}
                type="button"
                onClick={() => onNavigate(id)}
                className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                  active ? 'bg-[#faeef0] text-[#c66e87]' : 'text-[#887d86] hover:bg-[#faf5f3] hover:text-[#4c404a]'
                }`}
              >
                <span className="flex items-center gap-3"><Icon className={`h-[18px] w-[18px] ${id === 'favorites' && active ? 'fill-rose-300' : ''}`} />{label}</span>
                {id === 'favorites' && favorites.length > 0 && <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-[#bd7189]">{favorites.length}</span>}
              </button>
            );
          })}
        </nav>
      </div>

      <section className="flex min-h-0 flex-1 flex-col rounded-[24px] border border-white/80 bg-[#fffdfa]/90 p-4 shadow-[0_12px_35px_-24px_rgba(74,49,66,.32)]">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2 text-[#837681]"><Library className="h-4 w-4 text-[#cd8195]" /><h2 className="text-[10px] font-bold uppercase tracking-[.15em]">Your library</h2></div>
          <span className="rounded-full bg-[#f7efef] px-2 py-0.5 text-[10px] font-semibold text-[#9c8c96]">{songs.length} songs</span>
        </div>

        <button type="button" onClick={() => onNavigate('playlists')} className="mb-3 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#ebd9df] px-3 py-2.5 text-xs font-bold text-[#c16d85] transition hover:border-rose-200 hover:bg-[#fcf4f5]">
          <ListMusic className="h-4 w-4" /> Browse playlists
        </button>

        {playlists.length > 0 && (
          <div className="mb-3 max-h-36 space-y-1 overflow-y-auto border-b border-[#f1e7e7] pb-3">
            {playlists.map((playlist) => {
              const coverClass = PLAYLIST_COVERS.find((cover) => cover.id === playlist.cover)?.className || PLAYLIST_COVERS[0].className;
              return (
                <button key={playlist.id} type="button" onClick={() => onNavigate('playlist-detail', playlist.id)} className={`flex w-full items-center gap-2.5 rounded-xl px-2 py-2 text-left transition ${activeView === 'playlist-detail' ? 'hover:bg-[#faf4f4]' : 'hover:bg-[#faf4f4]'}`}>
                  <span className={`h-8 w-8 shrink-0 rounded-lg bg-gradient-to-br ${coverClass}`} />
                  <span className="min-w-0 flex-1"><span className="block truncate text-xs font-semibold text-[#544853]">{playlist.name}</span><span className="text-[10px] text-[#a99ba5]">{playlist.songIds.length} {playlist.songIds.length === 1 ? 'song' : 'songs'}</span></span>
                </button>
              );
            })}
          </div>
        )}

        <div className="flex-1 space-y-1 overflow-y-auto">
          <p className="mb-2 px-2 text-[10px] font-bold uppercase tracking-[.15em] text-[#b09fa9]">All songs</p>
          {songs.map((song) => {
            const active = currentSong?.id === song.id;
            return (
              <button key={song.id} type="button" onClick={() => playSong(song)} className={`group flex w-full items-center gap-2.5 rounded-xl px-2 py-2 text-left transition ${active ? 'bg-[#fcf0f2]' : 'hover:bg-[#faf5f3]'}`}>
                <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${song.gradient}`}>
                  {active && isPlaying ? <EqualizerBars className="h-3 w-3" /> : <span className="h-1.5 w-1.5 rounded-full bg-white/80" />}
                </span>
                <span className="min-w-0"><span className={`block truncate text-xs font-semibold ${active ? 'text-[#c76f87]' : 'text-[#534752]'}`}>{song.title}</span><span className="block truncate text-[10px] text-[#a496a0]">{song.subtitle}</span></span>
              </button>
            );
          })}
        </div>
      </section>
    </aside>
  );
}
