import { Heart, Home, Library, Search } from 'lucide-react';
import { useAudioPlayer } from '../context/AudioPlayerContext';
import { BrandLogo } from './BrandLogo';
import { EqualizerBars } from './EqualizerBars';

const NAV_ITEMS = [
  { id: 'home', label: 'Discover', icon: Home },
  { id: 'search', label: 'Search', icon: Search },
  { id: 'favorites', label: 'Favorites', icon: Heart },
];

export function Sidebar({ activeView, onNavigate }) {
  const { songs, favorites, currentSong, isPlaying, playSong } = useAudioPlayer();

  return (
    <aside className="hidden md:flex md:w-64 lg:w-72 shrink-0 flex-col gap-2.5 p-2.5 pr-0 select-none">
      {/* Brand & Primary Navigation Glass Card */}
      <div className="rounded-2xl border border-white/[0.07] bg-[#0b0c12]/90 backdrop-blur-2xl p-4 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.05),0_20px_40px_-20px_rgba(0,0,0,0.8)]">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="mb-6 block w-full text-left transition-opacity hover:opacity-90 focus:outline-none"
        >
          <BrandLogo />
        </button>

        <nav aria-label="Primary navigation" className="space-y-1">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activeView === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onNavigate(id)}
                className={`group flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all duration-200 ${
                  active
                    ? 'border border-purple-400/25 bg-gradient-to-r from-purple-500/20 via-violet-500/10 to-transparent text-white shadow-[0_0_24px_-8px_rgba(168,85,247,0.55)]'
                    : 'border border-transparent text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-100'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={`h-[18px] w-[18px] transition-colors ${
                      active
                        ? id === 'favorites'
                          ? 'text-purple-400 fill-purple-400'
                          : 'text-purple-400'
                        : 'text-zinc-400 group-hover:text-zinc-200'
                    }`}
                  />
                  <span>{label}</span>
                </span>
                {id === 'favorites' && favorites.length > 0 && (
                  <span className="rounded-full border border-purple-400/25 bg-purple-500/15 px-2 py-0.5 text-[11px] font-semibold text-purple-200">
                    {favorites.length}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Collection & Quick Queue Glass Card */}
      <div className="flex flex-1 min-h-0 flex-col rounded-2xl border border-white/[0.07] bg-[#0b0c12]/90 backdrop-blur-2xl p-4 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.05),0_20px_40px_-20px_rgba(0,0,0,0.8)]">
        <div className="mb-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2 text-zinc-300">
            <Library className="h-4 w-4 text-purple-400" />
            <h2 className="text-[11px] font-bold uppercase tracking-[0.14em] text-zinc-400">
              Collection
            </h2>
          </div>
          <span className="rounded-full bg-white/[0.05] px-2 py-0.5 text-[11px] font-medium text-zinc-400">
            {songs.length}
          </span>
        </div>

        {/* Liked Songs Shortcut */}
        <button
          type="button"
          onClick={() => onNavigate('favorites')}
          className={`mb-3.5 flex items-center gap-3 rounded-xl border p-2.5 text-left transition-all duration-200 ${
            activeView === 'favorites'
              ? 'border-purple-400/35 bg-purple-500/15 shadow-[0_8px_24px_-10px_rgba(168,85,247,0.45)]'
              : 'border-white/[0.06] bg-white/[0.025] hover:border-purple-400/20 hover:bg-white/[0.05]'
          }`}
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 via-violet-600 to-indigo-600 shadow-md shadow-purple-500/25">
            <Heart className="h-4 w-4 fill-white text-white" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">Liked Songs</p>
            <p className="truncate text-xs text-zinc-400">
              {favorites.length === 0
                ? 'Save your favorites'
                : `${favorites.length} ${favorites.length === 1 ? 'track' : 'tracks'}`}
            </p>
          </div>
        </button>

        {/* Quick Play List */}
        <div className="flex-1 overflow-y-auto space-y-1 pr-1">
          {songs.map((song) => {
            const active = currentSong?.id === song.id;
            return (
              <button
                key={song.id}
                type="button"
                onClick={() => playSong(song)}
                className={`group flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition-all duration-200 ${
                  active
                    ? 'bg-purple-500/15 text-purple-200 ring-1 ring-purple-400/25'
                    : 'text-zinc-300 hover:bg-white/[0.04] hover:text-white'
                }`}
              >
                <div
                  className={`h-8 w-8 shrink-0 rounded-lg bg-gradient-to-br ${song.gradient} ring-1 ring-white/10 flex items-center justify-center`}
                >
                  {active && isPlaying ? (
                    <EqualizerBars className="h-3 w-3" />
                  ) : (
                    <span
                      className={`h-1.5 w-1.5 rounded-full transition-colors ${
                        active ? 'bg-purple-300' : 'bg-white/50 group-hover:bg-white'
                      }`}
                    />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p
                    className={`truncate text-xs font-semibold ${
                      active ? 'text-purple-300' : 'text-zinc-200 group-hover:text-white'
                    }`}
                  >
                    {song.title}
                  </p>
                  <p className="truncate text-[11px] text-zinc-500">{song.subtitle}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
