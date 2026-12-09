import { Heart, Home, Search } from 'lucide-react';
import { useAudioPlayer } from '../context/AudioPlayerContext';

const ITEMS = [
  { id: 'home', label: 'Discover', icon: Home },
  { id: 'search', label: 'Search', icon: Search },
  { id: 'favorites', label: 'Favorites', icon: Heart },
];

export function MobileNav({ activeView, onNavigate }) {
  const { favorites } = useAudioPlayer();

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden grid grid-cols-3 border-t border-white/[0.08] bg-[#08090e]/95 backdrop-blur-2xl px-2 py-1.5"
    >
      {ITEMS.map(({ id, label, icon: Icon }) => {
        const active = activeView === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onNavigate(id)}
            className={`relative flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[11px] font-semibold transition-colors ${
              active ? 'text-purple-300' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <span className="relative">
              <Icon
                className={`h-5 w-5 ${
                  active && id === 'favorites' ? 'fill-purple-400 text-purple-400' : ''
                }`}
              />
              {id === 'favorites' && favorites.length > 0 && (
                <span className="absolute -right-2.5 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-purple-500 px-1 text-[9px] font-bold text-white shadow">
                  {favorites.length}
                </span>
              )}
            </span>
            <span>{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
