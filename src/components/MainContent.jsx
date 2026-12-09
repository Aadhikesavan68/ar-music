import { useEffect, useMemo, useRef } from 'react';
import {
  Clock,
  Heart,
  Loader2,
  Pause,
  Play,
  Search,
  Shuffle,
  Sparkles,
  X,
} from 'lucide-react';
import { useAudioPlayer } from '../context/AudioPlayerContext';
import { AlbumArt } from './AlbumArt';
import { BrandLogo } from './BrandLogo';
import { SongCard } from './SongCard';
import { SongRow } from './SongRow';

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function MainContent({ activeView, onNavigate, searchQuery, onSearchChange }) {
  const searchInputRef = useRef(null);
  const {
    songs,
    currentSong,
    isPlaying,
    isLoading,
    favorites,
    isShuffle,
    playSong,
    togglePlayPause,
    toggleShuffle,
    toggleFavorite,
    isFavorite,
  } = useAudioPlayer();

  useEffect(() => {
    if (activeView === 'search') {
      searchInputRef.current?.focus();
    }
  }, [activeView]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const favoriteSongs = useMemo(
    () => songs.filter((song) => favorites.includes(song.id)),
    [songs, favorites]
  );

  const visibleSongs = useMemo(() => {
    const baseList = activeView === 'favorites' ? favoriteSongs : songs;
    if (!normalizedQuery) return baseList;
    return baseList.filter(
      (song) =>
        song.title.toLowerCase().includes(normalizedQuery) ||
        song.subtitle.toLowerCase().includes(normalizedQuery)
    );
  }, [activeView, favoriteSongs, songs, normalizedQuery]);

  const handleShufflePlay = () => {
    if (!isShuffle) {
      toggleShuffle();
    }
    const pool = visibleSongs.length > 0 ? visibleSongs : songs;
    const randomSong = pool[Math.floor(Math.random() * pool.length)];
    if (randomSong) playSong(randomSong);
  };

  const heroSong = currentSong || songs[0];
  const heroLiked = heroSong ? isFavorite(heroSong.id) : false;

  return (
    <main className="relative flex-1 min-w-0 overflow-y-auto md:m-2.5 md:rounded-2xl bg-[#0a0b10] md:border md:border-white/[0.07] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)]">
      {/* Ambient Purple / Indigo Radial Mesh Glow */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[420px] opacity-60 blur-3xl transition-all duration-700"
        style={{
          background: `radial-gradient(circle at 15% 10%, ${
            heroSong?.glowColor || 'rgba(139,92,246,0.3)'
          }, transparent 52%), radial-gradient(circle at 85% 5%, rgba(99, 102, 241, 0.22), transparent 50%)`,
        }}
      />

      {/* Sticky Glassmorphic Top Header */}
      <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] bg-[#0a0b10]/75 px-4 py-3.5 backdrop-blur-2xl sm:px-7">
        <div className="flex items-center gap-3">
          {/* Mobile Brand */}
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="flex md:hidden items-center focus:outline-none"
            aria-label="AR Music Home"
          >
            <BrandLogo compact />
            <span className="ml-2.5 text-base font-extrabold tracking-tight bg-gradient-to-r from-white to-purple-200 bg-clip-text text-transparent">
              AR Music
            </span>
          </button>

          {/* View Pill Switcher */}
          <div className="hidden sm:flex items-center gap-1 rounded-full border border-white/[0.07] bg-white/[0.03] p-1">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                activeView === 'home'
                  ? 'bg-gradient-to-r from-purple-500 to-violet-600 text-white shadow-[0_4px_16px_-4px_rgba(168,85,247,0.65)]'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Discover
            </button>
            <button
              type="button"
              onClick={() => onNavigate('favorites')}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                activeView === 'favorites'
                  ? 'bg-gradient-to-r from-purple-500 to-violet-600 text-white shadow-[0_4px_16px_-4px_rgba(168,85,247,0.65)]'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Favorites ({favorites.length})
            </button>
          </div>
        </div>

        {/* Search Input */}
        <div className="relative flex-1 max-w-sm min-w-[200px]">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            ref={searchInputRef}
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search songs by title..."
            aria-label="Search songs by title"
            className="w-full rounded-full border border-white/[0.09] bg-white/[0.04] py-2 pl-10 pr-9 text-sm text-white placeholder-zinc-500 transition-all focus:border-purple-400/50 focus:bg-white/[0.06] focus:outline-none focus:ring-2 focus:ring-purple-500/20"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-zinc-400 hover:bg-white/10 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </header>

      {/* Main Scrollable Content */}
      <div className="relative z-10 space-y-9 px-4 py-6 sm:px-7 lg:px-9 pb-12">
        {/* HOME WELCOME & FEATURED HERO */}
        {activeView === 'home' && !normalizedQuery && heroSong && (
          <section aria-label="Welcome and featured track" className="space-y-4">
            {/* Personalized Welcome Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-purple-300/80">
                  {getGreeting()}
                </p>
                <h2 className="mt-1 text-xl sm:text-2xl font-bold tracking-tight text-white">
                  Welcome back to AR Music
                </h2>
              </div>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.03] px-3.5 py-1.5 text-xs font-medium text-zinc-300 backdrop-blur-md">
                <span className="h-2 w-2 rounded-full bg-purple-400 shadow-[0_0_8px_#a855f7]" />
                {songs.length} curated tracks ready
              </span>
            </div>

            {/* Featured Glass Hero Card */}
            <div className="relative overflow-hidden rounded-3xl border border-white/[0.09] bg-gradient-to-br from-white/[0.05] via-purple-950/20 to-black/60 p-5 sm:p-8 shadow-[0_28px_60px_-24px_rgba(0,0,0,0.9),inset_0_1px_0_0_rgba(255,255,255,0.08)] backdrop-blur-xl">
              <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-purple-600/20 blur-3xl" />

              <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-end gap-6 sm:gap-8">
                <AlbumArt
                  song={heroSong}
                  size="lg"
                  isPlaying={isPlaying}
                  className="shrink-0"
                />

                <div className="flex-1 min-w-0 space-y-3.5">
                  <div className="inline-flex items-center gap-2 rounded-full border border-purple-400/30 bg-purple-500/15 px-3 py-1 text-xs font-semibold text-purple-200 backdrop-blur-md">
                    <Sparkles className="h-3.5 w-3.5 text-purple-300" />
                    <span>{isPlaying ? 'Now Streaming' : 'Featured Spotlight'}</span>
                  </div>

                  <div>
                    <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white">
                      {heroSong.title}
                    </h1>
                    <p className="mt-2 text-sm sm:text-base text-zinc-300/90">
                      {heroSong.subtitle} · AR Music Signature Collection
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={togglePlayPause}
                      className="inline-flex items-center gap-2.5 rounded-full bg-white px-6 py-3 text-sm font-bold text-zinc-950 shadow-[0_10px_28px_-6px_rgba(168,85,247,0.65)] transition-all hover:scale-[1.03] hover:bg-purple-400 hover:text-white active:scale-95"
                    >
                      {isLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : isPlaying ? (
                        <Pause className="h-4 w-4 fill-current" />
                      ) : (
                        <Play className="h-4 w-4 fill-current" />
                      )}
                      <span>{isPlaying ? 'Pause' : 'Play Now'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleShufflePlay}
                      className="inline-flex items-center gap-2 rounded-full border border-white/[0.12] bg-white/[0.05] px-5 py-3 text-sm font-semibold text-zinc-100 backdrop-blur-md transition-all hover:border-purple-400/40 hover:bg-purple-500/15 hover:text-white active:scale-95"
                    >
                      <Shuffle className="h-4 w-4 text-purple-300" />
                      <span>Shuffle Play</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleFavorite(heroSong.id)}
                      aria-label={heroLiked ? 'Remove from favorites' : 'Add to favorites'}
                      className={`inline-flex h-11 w-11 items-center justify-center rounded-full border backdrop-blur-md transition-all hover:scale-105 ${
                        heroLiked
                          ? 'border-purple-400/50 bg-purple-500/20 text-purple-300'
                          : 'border-white/[0.12] bg-white/[0.04] text-zinc-300 hover:border-white/25 hover:text-white'
                      }`}
                    >
                      <Heart className={`h-5 w-5 ${heroLiked ? 'fill-purple-400 text-purple-400' : ''}`} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* FAVORITES HEADER */}
        {activeView === 'favorites' && (
          <section className="relative overflow-hidden flex flex-col sm:flex-row sm:items-end justify-between gap-4 rounded-3xl border border-purple-400/25 bg-gradient-to-r from-purple-900/35 via-[#11121c] to-indigo-950/35 p-6 sm:p-7 shadow-2xl">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 sm:h-20 sm:w-20 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-500 via-violet-600 to-indigo-600 shadow-[0_12px_30px_-8px_rgba(168,85,247,0.65)] ring-1 ring-white/20">
                <Heart className="h-8 w-8 fill-white text-white" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-purple-300">
                  Your Collection
                </p>
                <h1 className="mt-1 text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
                  Liked Songs
                </h1>
                <p className="mt-1 text-sm text-zinc-300">
                  {favoriteSongs.length}{' '}
                  {favoriteSongs.length === 1 ? 'track saved' : 'tracks saved'} in your
                  favorites
                </p>
              </div>
            </div>

            {favoriteSongs.length > 0 && (
              <button
                type="button"
                onClick={() => playSong(favoriteSongs[0])}
                className="inline-flex items-center gap-2 self-start sm:self-auto rounded-full bg-white px-5 py-2.5 text-sm font-bold text-zinc-950 shadow-[0_8px_24px_-6px_rgba(168,85,247,0.65)] hover:bg-purple-400 hover:text-white transition-all hover:scale-105"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>Play Favorites</span>
              </button>
            )}
          </section>
        )}

        {/* SEARCH HEADER */}
        {activeView === 'search' && (
          <section className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-purple-300/80">
                Library Search
              </p>
              <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                {normalizedQuery ? `Results for "${searchQuery}"` : 'Explore AR Music'}
              </h1>
              <p className="mt-1 text-sm text-zinc-400">
                {visibleSongs.length}{' '}
                {visibleSongs.length === 1 ? 'track' : 'tracks'} available
              </p>
            </div>
          </section>
        )}

        {/* EMPTY STATES */}
        {visibleSongs.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-white/[0.08] bg-white/[0.025] px-6 py-16 text-center backdrop-blur-xl">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-purple-300">
              {activeView === 'favorites' && !normalizedQuery ? (
                <Heart className="h-7 w-7" />
              ) : (
                <Search className="h-7 w-7" />
              )}
            </div>
            <h2 className="text-lg font-bold text-white">
              {activeView === 'favorites' && !normalizedQuery
                ? 'No favorite songs yet'
                : 'No matching tracks found'}
            </h2>
            <p className="mt-1.5 max-w-md text-sm text-zinc-400">
              {activeView === 'favorites' && !normalizedQuery
                ? 'Tap the heart icon on any song card or inside the player to save your favorites here.'
                : `We couldn't find any song matching "${searchQuery}". Try another title or clear your search.`}
            </p>
            <div className="mt-6 flex gap-3">
              {normalizedQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  className="rounded-full border border-white/15 bg-white/[0.06] px-5 py-2 text-sm font-semibold text-white hover:bg-white/15 transition-colors"
                >
                  Clear search
                </button>
              )}
              {activeView === 'favorites' && (
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="rounded-full bg-gradient-to-r from-purple-500 to-violet-600 px-5 py-2 text-sm font-bold text-white shadow-lg shadow-purple-500/25 hover:brightness-110 transition-all"
                >
                  Discover Music
                </button>
              )}
            </div>
          </div>
        ) : (
          <>
            {/* SONG CARDS GRID */}
            <section aria-label="Featured tracks">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg sm:text-xl font-bold tracking-tight text-white">
                  {activeView === 'favorites'
                    ? 'Favorite Tracks'
                    : normalizedQuery
                    ? 'Matching Songs'
                    : 'Featured Releases'}
                </h2>
                <span className="text-xs font-medium text-zinc-400">
                  Select any card to stream
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                {visibleSongs.map((song, idx) => (
                  <SongCard key={song.id} song={song} index={idx} />
                ))}
              </div>
            </section>

            {/* TRACKLIST TABLE */}
            <section aria-label="Track list">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-lg sm:text-xl font-bold tracking-tight text-white">
                  All Tracks
                </h2>
                <span className="text-xs font-medium text-zinc-400">
                  {visibleSongs.length}{' '}
                  {visibleSongs.length === 1 ? 'song' : 'songs'}
                </span>
              </div>

              <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-2 sm:p-3 backdrop-blur-md">
                {/* Table Header */}
                <div className="grid grid-cols-[28px_1fr_auto] sm:grid-cols-[38px_1fr_130px_92px] items-center gap-3 sm:gap-4 border-b border-white/[0.06] px-3 pb-2.5 mb-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-500">
                  <span className="text-center">#</span>
                  <span>Title</span>
                  <span className="hidden sm:block">Mood</span>
                  <span className="flex justify-end pr-1">
                    <Clock className="h-3.5 w-3.5" />
                  </span>
                </div>

                <div className="space-y-1">
                  {visibleSongs.map((song, idx) => (
                    <SongRow key={song.id} song={song} index={idx} />
                  ))}
                </div>
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  );
}
