import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Clock3,
  Heart,
  ListMusic,
  Loader2,
  LogOut,
  Music2,
  Pause,
  Play,
  Plus,
  Search,
  Shuffle,
  Sparkles,
  X,
} from 'lucide-react';
import { useAudioPlayer } from '../context/AudioPlayerContext';
import { useAuth } from '../context/AuthContext';
import { getAuthErrorMessage } from '../lib/auth';
import { AlbumArt } from './AlbumArt';
import { BrandLogo } from './BrandLogo';
import { PlaylistDialog, PLAYLIST_COVERS } from './PlaylistDialog';
import { SongCard } from './SongCard';
import { SongRow } from './SongRow';

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function PlaylistCover({ cover, className = '' }) {
  const gradient = PLAYLIST_COVERS.find((item) => item.id === cover)?.className || PLAYLIST_COVERS[0].className;
  return (
    <div className={`relative flex items-center justify-center overflow-hidden bg-gradient-to-br ${gradient} ${className}`}>
      <span className="absolute -right-7 -top-8 h-28 w-28 rounded-full border border-white/35" />
      <span className="absolute -bottom-9 -left-8 h-28 w-28 rounded-full bg-white/20 blur-xl" />
      <Music2 className="relative h-8 w-8 text-white/90 drop-shadow-sm" />
    </div>
  );
}

export function MainContent({ activeView, onNavigate, selectedPlaylistId, searchQuery, onSearchChange }) {
  const searchInputRef = useRef(null);
  const [dialog, setDialog] = useState(null);
  const [pendingSongId, setPendingSongId] = useState(null);
  const [logoutError, setLogoutError] = useState('');
  const [loggingOut, setLoggingOut] = useState(false);
  const { user, logout } = useAuth();
  const {
    songs,
    currentSong,
    isPlaying,
    isLoading,
    favorites,
    playlists,
    isShuffle,
    playSong,
    playPlaylist,
    selectPlaylistSong,
    togglePlayPause,
    toggleShuffle,
    toggleFavorite,
    isFavorite,
    createPlaylist,
    updatePlaylist,
    deletePlaylist,
    addSongToPlaylist,
    removeSongFromPlaylist,
  } = useAudioPlayer();

  useEffect(() => {
    if (activeView === 'search') searchInputRef.current?.focus();
  }, [activeView]);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const favoriteSongs = useMemo(
    () => songs.filter((song) => favorites.includes(song.id)),
    [songs, favorites]
  );
  const visibleSongs = useMemo(() => {
    const baseList = activeView === 'favorites' ? favoriteSongs : songs;
    if (!normalizedQuery) return baseList;
    return baseList.filter((song) =>
      `${song.title} ${song.subtitle} ${song.tag}`.toLowerCase().includes(normalizedQuery)
    );
  }, [activeView, favoriteSongs, songs, normalizedQuery]);
  const selectedPlaylist = playlists.find((playlist) => playlist.id === selectedPlaylistId);
  const playlistSongs = selectedPlaylist
    ? selectedPlaylist.songIds.map((id) => songs.find((song) => song.id === id)).filter(Boolean)
    : [];
  const heroSong = currentSong || songs[0];
  const heroLiked = heroSong ? isFavorite(heroSong.id) : false;

  const openCreateDialog = (songId = null) => {
    setPendingSongId(songId);
    setDialog({ mode: 'create' });
  };

  const handleSavePlaylist = (details) => {
    if (dialog.mode === 'edit' && dialog.playlist) {
      updatePlaylist(dialog.playlist.id, details);
    } else {
      const playlist = createPlaylist(details);
      if (pendingSongId) addSongToPlaylist(playlist.id, pendingSongId);
    }
    setDialog(null);
    setPendingSongId(null);
  };

  const handleShufflePlay = () => {
    if (!isShuffle) toggleShuffle();
    const pool = visibleSongs.length ? visibleSongs : songs;
    const song = pool[Math.floor(Math.random() * pool.length)];
    if (song) playSong(song);
  };

  const handlePlayPlaylist = (playlist, songId) => {
    if (playlist.songIds.length) playPlaylist(playlist, songId);
  };

  const handleDeletePlaylist = (playlist) => {
    if (window.confirm(`Delete "${playlist.name}"? This can't be undone.`)) {
      deletePlaylist(playlist.id);
      onNavigate('playlists');
    }
  };

  const handleLogout = async () => {
    setLogoutError('');
    setLoggingOut(true);
    try {
      await logout();
    } catch (error) {
      setLogoutError(getAuthErrorMessage(error));
      setLoggingOut(false);
    }
  };

  const contentTitle =
    activeView === 'favorites'
      ? 'Liked songs'
      : activeView === 'search'
        ? 'Find your next favorite'
        : 'A little soundtrack for today';

  return (
    <main className="relative flex-1 min-w-0 overflow-y-auto md:m-2.5 md:rounded-[28px] bg-[#fffdfa] text-[#382f37] shadow-[0_12px_42px_-30px_rgba(74,49,66,.3)]">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[370px] bg-[radial-gradient(ellipse_at_8%_0%,rgba(255,215,220,.5),transparent_48%),radial-gradient(ellipse_at_85%_0%,rgba(226,216,255,.52),transparent_44%)]" />

      <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-[#eee5e6]/80 bg-[#fffdfa]/85 px-4 py-3.5 backdrop-blur-xl sm:px-7">
        <div className="flex items-center gap-4">
          <button type="button" onClick={() => onNavigate('home')} className="flex items-center md:hidden" aria-label="AR Music home">
            <BrandLogo compact />
            <span className="ml-2 text-sm font-bold tracking-tight text-[#574650]">AR Music</span>
          </button>
          <nav aria-label="Library views" className="flex items-center gap-1 rounded-full bg-[#f7f1f0] p-1">
            {[
              ['home', 'Discover'],
              ['favorites', `Favorites${favorites.length ? ` · ${favorites.length}` : ''}`],
              ['playlists', 'Playlists'],
            ].map(([view, label]) => (
              <button
                key={view}
                type="button"
                onClick={() => onNavigate(view)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition sm:px-4 ${
                  activeView === view || (view === 'playlists' && activeView === 'playlist-detail')
                    ? 'bg-white text-[#4c3945] shadow-sm'
                    : 'text-[#8f818a] hover:text-[#4c3945]'
                }`}
              >
                {label}
              </button>
            ))}
          </nav>
        </div>

        <div className="relative order-3 w-full sm:order-none sm:w-auto sm:flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a99ca5]" />
          <input
            ref={searchInputRef}
            type="search"
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search songs..."
            aria-label="Search songs"
            className="w-full rounded-full border border-[#eee4e6] bg-white/75 py-2 pl-10 pr-9 text-sm text-[#443942] outline-none transition placeholder:text-[#b3a7af] focus:border-rose-200 focus:ring-4 focus:ring-rose-100/70"
          />
          {searchQuery && (
            <button type="button" onClick={() => onSearchChange('')} aria-label="Clear search" className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#a99ca5] hover:bg-[#f7eff1]">
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 sm:ml-auto">
          <span className="hidden max-w-36 truncate text-xs font-semibold text-[#8d7e89] sm:block">
            {user?.user_metadata?.full_name || user?.email}
          </span>
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#eee2e6] bg-white/80 px-3 py-2 text-xs font-bold text-[#977987] transition hover:border-rose-200 hover:bg-[#fff7f8] hover:text-[#bd718b] disabled:cursor-wait disabled:opacity-60"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>{loggingOut ? 'Signing out…' : 'Sign out'}</span>
          </button>
        </div>
        {logoutError && <p role="alert" className="order-4 w-full text-right text-xs font-medium text-rose-600">{logoutError}</p>}
      </header>

      <div className="relative z-10 space-y-9 px-4 py-6 pb-12 sm:px-7 lg:px-9">
        {activeView === 'home' && !normalizedQuery && heroSong && (
          <section aria-label="Welcome to AR Music" className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-[.19em] text-[#cf7b91]">{getGreeting()}</p>
                <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#3d333c] sm:text-3xl">Your music, your moments.</h1>
                <p className="mt-1 text-sm text-[#958791]">A softer place to find the songs that feel like you.</p>
              </div>
              <button type="button" onClick={() => openCreateDialog()} className="inline-flex items-center gap-2 rounded-full border border-[#eedde2] bg-white/80 px-4 py-2.5 text-xs font-bold text-[#bd6982] shadow-sm transition hover:-translate-y-0.5 hover:border-rose-200 hover:shadow-md">
                <Plus className="h-4 w-4" /> Create playlist
              </button>
            </div>

            <div className="relative overflow-hidden rounded-[30px] border border-white bg-gradient-to-br from-[#fae8e7] via-[#f5e8f3] to-[#e9e9fa] p-5 shadow-[0_20px_55px_-35px_rgba(134,93,123,.4)] sm:p-8">
              <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full bg-white/55 blur-3xl" />
              <div className="relative flex flex-col items-start gap-6 sm:flex-row sm:items-end sm:gap-8">
                <AlbumArt song={heroSong} size="lg" isPlaying={isPlaying} className="shrink-0 shadow-[0_20px_40px_-22px_rgba(62,37,67,.45)]" />
                <div className="min-w-0 flex-1 pb-1">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/55 px-3 py-1 text-[11px] font-bold text-[#a76680]">
                    <Sparkles className="h-3.5 w-3.5" /> {isPlaying ? 'Now playing' : 'Today’s little escape'}
                  </span>
                  <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#3f3340] sm:text-4xl">{heroSong.title}</h2>
                  <p className="mt-1.5 text-sm text-[#796c79]">{heroSong.subtitle} · AR Music collection</p>
                  <div className="mt-5 flex flex-wrap items-center gap-2.5">
                    <button type="button" onClick={togglePlayPause} className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#df8194] to-[#ba8cd2] px-5 py-3 text-sm font-bold text-white shadow-[0_9px_24px_-9px_rgba(199,114,153,.75)] transition hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0">
                      {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : isPlaying ? <Pause className="h-4 w-4 fill-current" /> : <Play className="h-4 w-4 fill-current" />}
                      {isPlaying ? 'Pause' : 'Play now'}
                    </button>
                    <button type="button" onClick={handleShufflePlay} className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/60 px-4 py-3 text-sm font-semibold text-[#6e5d6d] transition hover:bg-white">
                      <Shuffle className="h-4 w-4" /> Shuffle
                    </button>
                    <button type="button" onClick={() => toggleFavorite(heroSong.id)} aria-label={heroLiked ? 'Remove from favorites' : 'Add to favorites'} className={`rounded-full border border-white/80 bg-white/60 p-3 transition hover:scale-105 ${heroLiked ? 'text-rose-500' : 'text-[#968593]'}`}>
                      <Heart className={`h-4 w-4 ${heroLiked ? 'fill-rose-400' : ''}`} />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {playlists.length > 0 && (
              <section aria-label="Your playlists">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-lg font-bold tracking-tight text-[#443943]">Made for your moments</h2>
                  <button type="button" onClick={() => onNavigate('playlists')} className="text-xs font-semibold text-[#c4778c] hover:text-[#a85872]">All playlists</button>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                  {playlists.slice(0, 4).map((playlist) => (
                    <button key={playlist.id} type="button" onClick={() => onNavigate('playlist-detail', playlist.id)} className="flex items-center gap-3 rounded-2xl border border-[#f0e5e6] bg-white/75 p-2.5 text-left transition hover:-translate-y-0.5 hover:shadow-md">
                      <PlaylistCover cover={playlist.cover} className="h-12 w-12 shrink-0 rounded-xl" />
                      <span className="min-w-0"><span className="block truncate text-xs font-bold text-[#4b3f49]">{playlist.name}</span><span className="text-[11px] text-[#a3949e]">{playlist.songIds.length} {playlist.songIds.length === 1 ? 'song' : 'songs'}</span></span>
                    </button>
                  ))}
                </div>
              </section>
            )}
          </section>
        )}

        {activeView === 'favorites' && (
          <section className="flex flex-col justify-between gap-4 rounded-[26px] border border-[#f1e4eb] bg-gradient-to-r from-[#fbeaec] via-[#f7edf7] to-[#eeedfb] p-5 sm:flex-row sm:items-end sm:p-7">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#f1a0aa] to-[#b994df] text-white shadow-lg shadow-rose-200/50"><Heart className="h-7 w-7 fill-current" /></div>
              <div><p className="text-xs font-bold uppercase tracking-[.17em] text-[#bd718b]">Your collection</p><h1 className="mt-1 text-3xl font-bold text-[#463743]">Liked songs</h1><p className="mt-1 text-sm text-[#93848f]">{favoriteSongs.length} {favoriteSongs.length === 1 ? 'song' : 'songs'} saved for later</p></div>
            </div>
            {favoriteSongs.length > 0 && <button type="button" onClick={() => playSong(favoriteSongs[0])} className="inline-flex items-center gap-2 self-start rounded-full bg-white px-4 py-2.5 text-sm font-bold text-[#bd6f87] shadow-sm transition hover:shadow-md sm:self-auto"><Play className="h-4 w-4 fill-current" /> Play favorites</button>}
          </section>
        )}

        {activeView === 'search' && (
          <section>
            <p className="text-xs font-bold uppercase tracking-[.18em] text-[#cc8194]">Explore</p>
            <h1 className="mt-1 text-2xl font-bold text-[#443943]">{normalizedQuery ? `Results for “${searchQuery}”` : contentTitle}</h1>
            <p className="mt-1 text-sm text-[#9b8d97]">{visibleSongs.length} {visibleSongs.length === 1 ? 'track' : 'tracks'} to explore</p>
          </section>
        )}

        {activeView === 'playlists' && (
          <section>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div><p className="text-xs font-bold uppercase tracking-[.18em] text-[#cc8194]">Your library</p><h1 className="mt-1 text-3xl font-bold text-[#443943]">Playlists</h1><p className="mt-1 text-sm text-[#9b8d97]">Your own little worlds of music.</p></div>
              <button type="button" onClick={() => openCreateDialog()} className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#df8194] to-[#ba8cd2] px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-rose-200/50 transition hover:-translate-y-0.5"><Plus className="h-4 w-4" /> Create playlist</button>
            </div>
            {playlists.length ? (
              <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                {playlists.map((playlist) => (
                  <article key={playlist.id} className="group rounded-[22px] border border-[#f0e5e6] bg-white/80 p-3 transition hover:-translate-y-1 hover:shadow-[0_18px_38px_-24px_rgba(103,71,87,.3)]">
                    <button type="button" onClick={() => onNavigate('playlist-detail', playlist.id)} className="w-full text-left">
                      <PlaylistCover cover={playlist.cover} className="aspect-square w-full rounded-[17px] shadow-inner" />
                      <span className="mt-3 block truncate text-sm font-bold text-[#493e48]">{playlist.name}</span>
                      <span className="mt-0.5 block truncate text-xs text-[#9a8d97]">{playlist.songIds.length} {playlist.songIds.length === 1 ? 'song' : 'songs'}{playlist.description ? ` · ${playlist.description}` : ''}</span>
                    </button>
                  </article>
                ))}
              </div>
            ) : (
              <div className="mt-6 rounded-[26px] border border-dashed border-[#eadde2] bg-white/65 px-6 py-14 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#faedf0] text-[#cf7b91]"><ListMusic className="h-7 w-7" /></div>
                <h2 className="mt-4 text-lg font-bold text-[#4a3e48]">Your playlists start here</h2>
                <p className="mx-auto mt-1 max-w-sm text-sm text-[#9a8d97]">Gather the songs you love into a collection for every mood and moment.</p>
                <button type="button" onClick={() => openCreateDialog()} className="mt-5 rounded-full bg-gradient-to-r from-[#df8194] to-[#ba8cd2] px-5 py-2.5 text-sm font-bold text-white shadow-md">Create your first playlist</button>
              </div>
            )}
          </section>
        )}

        {activeView === 'playlist-detail' && selectedPlaylist && (
          <section>
            <button type="button" onClick={() => onNavigate('playlists')} className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#9a8b96] transition hover:text-[#c46e87]"><ArrowLeft className="h-4 w-4" /> All playlists</button>
            <div className="relative flex flex-col gap-5 overflow-hidden rounded-[28px] border border-white bg-gradient-to-br from-[#f9e9e8] via-[#f4e9f4] to-[#e9eafa] p-5 sm:flex-row sm:items-end sm:p-7">
              <PlaylistCover cover={selectedPlaylist.cover} className="h-36 w-36 shrink-0 rounded-[22px] shadow-[0_18px_36px_-18px_rgba(77,51,75,.35)] sm:h-48 sm:w-48" />
              <div className="relative min-w-0 flex-1 pb-1">
                <p className="text-xs font-bold uppercase tracking-[.18em] text-[#ba7188]">Playlist</p>
                <h1 className="mt-1 break-words text-3xl font-bold tracking-tight text-[#413540] sm:text-4xl">{selectedPlaylist.name}</h1>
                {selectedPlaylist.description && <p className="mt-2 max-w-xl text-sm text-[#837481]">{selectedPlaylist.description}</p>}
                <p className="mt-2 text-xs text-[#988b97]">{playlistSongs.length} {playlistSongs.length === 1 ? 'song' : 'songs'}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button type="button" disabled={!playlistSongs.length} onClick={() => handlePlayPlaylist(selectedPlaylist)} className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#df8194] to-[#ba8cd2] px-4 py-2.5 text-sm font-bold text-white shadow-md disabled:cursor-not-allowed disabled:opacity-45"><Play className="h-4 w-4 fill-current" /> Play playlist</button>
                  <button type="button" disabled={!playlistSongs.length} onClick={() => { if (!isShuffle) toggleShuffle(); handlePlayPlaylist(selectedPlaylist, playlistSongs[Math.floor(Math.random() * playlistSongs.length)]?.id); }} className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/65 px-4 py-2.5 text-sm font-semibold text-[#725f70] disabled:opacity-45"><Shuffle className="h-4 w-4" /> Shuffle</button>
                  <button type="button" onClick={() => setDialog({ mode: 'edit', playlist: selectedPlaylist })} className="rounded-full border border-white/80 bg-white/65 px-4 py-2.5 text-sm font-semibold text-[#725f70]">Edit</button>
                  <button type="button" onClick={() => handleDeletePlaylist(selectedPlaylist)} className="rounded-full border border-white/80 bg-white/65 px-4 py-2.5 text-sm font-semibold text-[#a36f7c]">Delete</button>
                </div>
              </div>
            </div>

            <div className="mt-7">
              {playlistSongs.length ? (
                <>
                  <div className="mb-3 grid grid-cols-[32px_1fr_auto] items-center gap-2 border-b border-[#eee5e6] px-3 pb-2.5 text-[10px] font-bold uppercase tracking-[.14em] text-[#aa9ba5] sm:grid-cols-[40px_1fr_125px_112px] sm:gap-3">
                    <span className="text-center">#</span><span>Title</span><span className="hidden sm:block">Mood</span><span className="flex justify-end pr-1"><Clock3 className="h-3.5 w-3.5" /></span>
                  </div>
                  <div className="space-y-1">
                    {playlistSongs.map((song, index) => (
                      <SongRow key={song.id} song={song} index={index} onCreatePlaylist={openCreateDialog} onRemove={(id) => removeSongFromPlaylist(selectedPlaylist.id, id)} onSelect={(selectedSong) => selectPlaylistSong(selectedPlaylist, selectedSong.id)} />
                    ))}
                  </div>
                </>
              ) : (
                <div className="rounded-[24px] border border-dashed border-[#eadde2] bg-white/55 px-6 py-12 text-center">
                  <Music2 className="mx-auto h-8 w-8 text-[#d58ca0]" />
                  <h2 className="mt-3 font-bold text-[#4b3e49]">A little room for your favorites</h2>
                  <p className="mt-1 text-sm text-[#9a8d97]">Add songs using the playlist icon on any track.</p>
                  <button type="button" onClick={() => onNavigate('home')} className="mt-4 rounded-full border border-[#ecdce2] bg-white px-4 py-2 text-xs font-bold text-[#bd7189]">Browse songs</button>
                </div>
              )}
            </div>
          </section>
        )}

        {activeView !== 'playlists' && activeView !== 'playlist-detail' && (
          <section aria-label="Song library">
            {activeView !== 'home' && (
              <div className="mb-5">
                <p className="text-xs font-bold uppercase tracking-[.18em] text-[#cc8194]">{activeView === 'favorites' ? 'Your collection' : 'The library'}</p>
                <h1 className="mt-1 text-2xl font-bold text-[#443943]">{activeView === 'favorites' ? 'The songs you love' : contentTitle}</h1>
              </div>
            )}
            {visibleSongs.length ? (
              <>
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-lg font-bold tracking-tight text-[#443943]">{activeView === 'favorites' ? 'Favorite tracks' : normalizedQuery ? 'Matching songs' : 'Made to be replayed'}</h2>
                  <span className="text-xs font-medium text-[#a0929c]">{visibleSongs.length} {visibleSongs.length === 1 ? 'track' : 'tracks'}</span>
                </div>
                <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                  {visibleSongs.map((song, index) => <SongCard key={song.id} song={song} index={index} onCreatePlaylist={openCreateDialog} />)}
                </div>
                <div className="mt-9">
                  <div className="mb-3 flex items-center justify-between">
                    <h2 className="text-lg font-bold tracking-tight text-[#443943]">All tracks</h2>
                    <span className="text-xs text-[#a0929c]">{visibleSongs.length} {visibleSongs.length === 1 ? 'song' : 'songs'}</span>
                  </div>
                  <div className="rounded-[22px] border border-[#f0e7e6] bg-white/75 p-2 sm:p-3">
                    <div className="mb-1.5 grid grid-cols-[32px_1fr_auto] items-center gap-2 border-b border-[#f1e8e8] px-2.5 pb-2.5 text-[10px] font-bold uppercase tracking-[.14em] text-[#aa9ba5] sm:grid-cols-[40px_1fr_125px_112px] sm:gap-3">
                      <span className="text-center">#</span><span>Title</span><span className="hidden sm:block">Mood</span><span className="flex justify-end pr-1"><Clock3 className="h-3.5 w-3.5" /></span>
                    </div>
                    <div className="space-y-1">{visibleSongs.map((song, index) => <SongRow key={song.id} song={song} index={index} onCreatePlaylist={openCreateDialog} />)}</div>
                  </div>
                </div>
              </>
            ) : (
              <div className="rounded-[26px] border border-dashed border-[#eadde2] bg-white/65 px-6 py-14 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#faedf0] text-[#cf7b91]">{activeView === 'favorites' && !normalizedQuery ? <Heart className="h-7 w-7" /> : <Search className="h-7 w-7" />}</div>
                <h2 className="mt-4 text-lg font-bold text-[#4a3e48]">{activeView === 'favorites' && !normalizedQuery ? 'Nothing liked just yet' : 'No matching tracks'}</h2>
                <p className="mx-auto mt-1 max-w-md text-sm text-[#9a8d97]">{activeView === 'favorites' && !normalizedQuery ? 'Tap the heart beside a song to keep it close. Your favorites will be waiting here.' : `We couldn't find a song matching “${searchQuery}”. Try another search.`}</p>
                {normalizedQuery && <button type="button" onClick={() => onSearchChange('')} className="mt-5 rounded-full border border-[#eadde2] bg-white px-4 py-2 text-xs font-bold text-[#bd7189]">Clear search</button>}
              </div>
            )}
          </section>
        )}
      </div>

      {dialog && (
        <PlaylistDialog
          playlist={dialog.mode === 'edit' ? dialog.playlist : null}
          onClose={() => {
            setDialog(null);
            setPendingSongId(null);
          }}
          onSave={handleSavePlaylist}
        />
      )}
    </main>
  );
}
