import { Heart, Home, ListMusic, Search } from 'lucide-react';
import { useAudioPlayer } from '../context/AudioPlayerContext';

const ITEMS = [
  { id: 'home', label: 'Discover', icon: Home },
  { id: 'search', label: 'Search', icon: Search },
  { id: 'playlists', label: 'Playlists', icon: ListMusic },
  { id: 'favorites', label: 'Liked', icon: Heart },
];

export function MobileNav({ activeView, onNavigate }) {
  const { favorites } = useAudioPlayer();

  return (
    <nav aria-label="Mobile navigation" className="lg:hidden grid grid-cols-4 border-t border-[#eee4e6] bg-[#fffdfa]/95 px-2 py-1.5 backdrop-blur-xl">
      {ITEMS.map(({ id, label, icon: Icon }) => {
        const active = activeView === id || (id === 'playlists' && activeView === 'playlist-detail');
        return (
          <button key={id} type="button" onClick={() => onNavigate(id)} className={`relative flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[10px] font-semibold transition-colors ${active ? 'text-[#cb7189]' : 'text-[#a3949e] hover:text-[#574952]'}`}>
            <span className="relative">
              <Icon className={`h-5 w-5 ${active && id === 'favorites' ? 'fill-rose-300' : ''}`} />
              {id === 'favorites' && favorites.length > 0 && <span className="absolute -right-2 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#d77d92] px-1 text-[9px] font-bold text-white">{favorites.length}</span>}
            </span>
            <span>{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
