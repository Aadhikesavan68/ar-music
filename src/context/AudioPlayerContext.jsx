import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { SONGS } from '../data/songs';

const FAVORITES_STORAGE_KEY = 'thoovaanam_favorites';
const VOLUME_STORAGE_KEY = 'thoovaanam_volume';
const PLAYLISTS_STORAGE_KEY = 'ar_music_playlists';
const LEGACY_DATA_OWNER_KEY = 'ar_music_legacy_data_owner';

const AudioPlayerContext = createContext(null);

function loadStoredUserData(storageKey, userId, normalize) {
  if (!userId) return normalize(null);

  try {
    const accountStorageKey = `${storageKey}:${userId}`;
    const accountData = localStorage.getItem(accountStorageKey);
    if (accountData !== null) return normalize(JSON.parse(accountData));

    const legacyOwner = localStorage.getItem(LEGACY_DATA_OWNER_KEY);
    if (legacyOwner && legacyOwner !== userId) return normalize(null);

    const legacyData = localStorage.getItem(storageKey);
    if (legacyData === null) return normalize(null);

    if (!legacyOwner) localStorage.setItem(LEGACY_DATA_OWNER_KEY, userId);
    const parsed = normalize(JSON.parse(legacyData));
    localStorage.setItem(accountStorageKey, JSON.stringify(parsed));
    localStorage.removeItem(storageKey);
    return parsed;
  } catch {
    return normalize(null);
  }
}

function normalizeFavorites(parsed) {
  if (!Array.isArray(parsed)) return [];
  const validIds = new Set(SONGS.map((song) => song.id));
  return parsed.filter((id) => validIds.has(id));
}

function loadStoredFavorites(userId) {
  return loadStoredUserData(FAVORITES_STORAGE_KEY, userId, normalizeFavorites);
}

function loadStoredVolume() {
  try {
    const raw = localStorage.getItem(VOLUME_STORAGE_KEY);
    if (raw === null) return 0.85;
    const num = Number(raw);
    if (Number.isFinite(num) && num >= 0 && num <= 1) return num;
    return 0.85;
  } catch {
    return 0.85;
  }
}

function normalizePlaylists(parsed) {
  if (!Array.isArray(parsed)) return [];
  const validIds = new Set(SONGS.map((song) => song.id));
  return parsed
    .filter(
      (playlist) =>
        playlist &&
        typeof playlist.id === 'string' &&
        typeof playlist.name === 'string'
    )
    .map((playlist) => ({
      id: playlist.id,
      name: playlist.name,
      description: typeof playlist.description === 'string' ? playlist.description : '',
      cover: typeof playlist.cover === 'string' ? playlist.cover : 'rose',
      songIds: Array.isArray(playlist.songIds)
        ? [...new Set(playlist.songIds.filter((id) => validIds.has(id)))]
        : [],
    }));
}

function loadStoredPlaylists(userId) {
  return loadStoredUserData(PLAYLISTS_STORAGE_KEY, userId, normalizePlaylists);
}

function getMediaErrorMessage(mediaError) {
  if (!mediaError) return 'Unable to load this audio track.';
  switch (mediaError.code) {
    case MediaError.MEDIA_ERR_NETWORK:
      return 'Network error while streaming audio. Please check your connection.';
    case MediaError.MEDIA_ERR_DECODE:
      return 'Audio decoding failed. Please try another track.';
    case MediaError.MEDIA_ERR_SRC_NOT_SUPPORTED:
      return 'Audio source could not be loaded or is unsupported.';
    default:
      return 'Playback failed. Please retry or skip to the next track.';
  }
}

export function AudioPlayerProvider({ children, userId }) {
  const audioRef = useRef(null);
  const playRequestIdRef = useRef(0);
  const isSeekingRef = useRef(false);
  const shuffleHistoryRef = useRef([]);
  const queueSongIdsRef = useRef(null);

  const [currentSongId, setCurrentSongId] = useState(SONGS[0].id);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [durationsById, setDurationsById] = useState({});
  const [volume, setVolumeState] = useState(loadStoredVolume);
  const [isMuted, setIsMuted] = useState(false);
  const [isShuffle, setIsShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState('off'); // 'off' | 'all' | 'one'
  const [favorites, setFavorites] = useState(() => loadStoredFavorites(userId));
  const [playlists, setPlaylists] = useState(() => loadStoredPlaylists(userId));
  const [error, setError] = useState(null);

  const currentSong = useMemo(
    () => SONGS.find((song) => song.id === currentSongId) || SONGS[0],
    [currentSongId]
  );

  // Refs to keep event listeners fresh without rebinding
  const currentSongRef = useRef(currentSong);
  currentSongRef.current = currentSong;

  const isShuffleRef = useRef(isShuffle);
  isShuffleRef.current = isShuffle;

  const repeatModeRef = useRef(repeatMode);
  repeatModeRef.current = repeatMode;

  const getAudio = useCallback(() => {
    if (!audioRef.current) {
      const audio = new Audio();
      audio.preload = 'metadata';
      audio.volume = isMuted ? 0 : volume;
      audioRef.current = audio;
    }
    return audioRef.current;
  }, []); // volume/mute synced via dedicated effect

  // Persist favorites
  useEffect(() => {
    try {
      localStorage.setItem(`${FAVORITES_STORAGE_KEY}:${userId}`, JSON.stringify(favorites));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }, [favorites, userId]);

  useEffect(() => {
    try {
      localStorage.setItem(`${PLAYLISTS_STORAGE_KEY}:${userId}`, JSON.stringify(playlists));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }, [playlists, userId]);

  // Persist volume & sync audio element
  useEffect(() => {
    const audio = getAudio();
    audio.volume = isMuted ? 0 : volume;
    try {
      localStorage.setItem(VOLUME_STORAGE_KEY, String(volume));
    } catch {
      // Ignore storage errors
    }
  }, [volume, isMuted, getAudio]);

  const playSong = useCallback(
    async (song, preserveQueue = false) => {
      if (!song) return;
      if (!preserveQueue) queueSongIdsRef.current = null;
      const audio = getAudio();
      const requestId = ++playRequestIdRef.current;

      // Stop any existing playback immediately to prevent overlap
      audio.pause();
      setError(null);
      setIsLoading(true);

      const isSameTrack = currentSongRef.current?.id === song.id && audio.src === song.url;
      setCurrentSongId(song.id);

      if (!isSameTrack) {
        setCurrentTime(0);
        setDuration(durationsById[song.id] || 0);
        audio.src = song.url;
        audio.load();
      } else if (audio.error) {
        setCurrentTime(0);
        audio.load();
      }

      try {
        await audio.play();
        if (requestId !== playRequestIdRef.current) {
          audio.pause();
          return;
        }
        setIsPlaying(true);
        setIsLoading(false);
      } catch (err) {
        if (requestId !== playRequestIdRef.current) return;
        // AbortError occurs normally when quickly switching tracks
        if (err && err.name === 'AbortError') return;

        setIsPlaying(false);
        setIsLoading(false);
        if (err && err.name === 'NotAllowedError') {
          setError('Browser blocked playback. Click Play to start listening.');
        } else {
          setError(`Failed to play "${song.title}". Please try again.`);
        }
      }
    },
    [getAudio, durationsById]
  );

  const pickNextShuffleSong = useCallback((excludeId) => {
    const queue = queueSongIdsRef.current;
    const songsInQueue = queue
      ? queue.songIds.map((id) => SONGS.find((song) => song.id === id)).filter(Boolean)
      : SONGS;
    const candidates = songsInQueue.filter((song) => song.id !== excludeId);
    if (candidates.length === 0) {
      return songsInQueue.find((song) => song.id === excludeId) || SONGS[0];
    }
    const randomIndex = Math.floor(Math.random() * candidates.length);
    return candidates[randomIndex];
  }, []);

  const playNext = useCallback(
    (fromEnded = false) => {
      const active = currentSongRef.current;
      const queue = queueSongIdsRef.current;
      const songList = queue
        ? queue.songIds.map((id) => SONGS.find((song) => song.id === id)).filter(Boolean)
        : SONGS;
      const currentIndex = songList.findIndex((song) => song.id === active.id);

      if (isShuffleRef.current) {
        shuffleHistoryRef.current.push(active.id);
        const nextSong = pickNextShuffleSong(active.id);
        if (queue && !songList.some((song) => song.id === nextSong.id)) return;
        playSong(nextSong, true);
        return;
      }

      const isLast = currentIndex === songList.length - 1;
      if (fromEnded && isLast && repeatModeRef.current === 'off') {
        const audio = getAudio();
        audio.pause();
        audio.currentTime = 0;
        setIsPlaying(false);
        setCurrentTime(0);
        return;
      }

      const nextIndex = (currentIndex + 1) % songList.length;
      playSong(songList[nextIndex], true);
    },
    [getAudio, pickNextShuffleSong, playSong]
  );

  const playPrevious = useCallback(() => {
    const audio = getAudio();
    if (audio.currentTime > 3) {
      audio.currentTime = 0;
      setCurrentTime(0);
      if (!isPlaying) {
        playSong(currentSongRef.current, Boolean(queueSongIdsRef.current));
      }
      return;
    }

    if (isShuffleRef.current && shuffleHistoryRef.current.length > 0) {
      const prevId = shuffleHistoryRef.current.pop();
      const prevSong = SONGS.find((s) => s.id === prevId);
      if (prevSong) {
        playSong(prevSong, Boolean(queueSongIdsRef.current));
        return;
      }
    }

    const queue = queueSongIdsRef.current;
    const songList = queue
      ? queue.songIds.map((id) => SONGS.find((song) => song.id === id)).filter(Boolean)
      : SONGS;
    const currentIndex = songList.findIndex((song) => song.id === currentSongRef.current.id);
    const prevIndex = (currentIndex - 1 + songList.length) % songList.length;
    playSong(songList[prevIndex], Boolean(queue));
  }, [getAudio, isPlaying, playSong]);

  const togglePlayPause = useCallback(async () => {
    const audio = getAudio();
    const active = currentSongRef.current;

    if (!audio.src || audio.error) {
      await playSong(active, Boolean(queueSongIdsRef.current));
      return;
    }

    if (audio.paused) {
      const requestId = ++playRequestIdRef.current;
      setError(null);
      setIsLoading(true);
      try {
        await audio.play();
        if (requestId !== playRequestIdRef.current) return;
        setIsPlaying(true);
        setIsLoading(false);
      } catch (err) {
        if (requestId !== playRequestIdRef.current) return;
        if (err && err.name === 'AbortError') return;
        setIsPlaying(false);
        setIsLoading(false);
        setError(`Could not resume "${active.title}".`);
      }
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  }, [getAudio, playSong]);

  const selectOrToggleSong = useCallback(
    (song) => {
      if (!song) return;
      if (currentSongRef.current?.id === song.id) {
        togglePlayPause();
      } else {
        playSong(song);
      }
    },
    [playSong, togglePlayPause]
  );

  const seek = useCallback(
    (timeInSeconds) => {
      const audio = getAudio();
      const clamped = Math.max(0, Math.min(timeInSeconds, audio.duration || duration || 0));
      if (!audio.src) {
        audio.src = currentSongRef.current.url;
      }
      audio.currentTime = clamped;
      setCurrentTime(clamped);
    },
    [getAudio, duration]
  );

  const setSeeking = useCallback((seeking) => {
    isSeekingRef.current = seeking;
  }, []);

  const setVolume = useCallback((newVolume) => {
    const clamped = Math.max(0, Math.min(1, newVolume));
    setVolumeState(clamped);
    if (clamped > 0) {
      setIsMuted(false);
    }
  }, []);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => !prev);
  }, []);

  const toggleShuffle = useCallback(() => {
    setIsShuffle((prev) => {
      if (prev) {
        shuffleHistoryRef.current = [];
      }
      return !prev;
    });
  }, []);

  const cycleRepeat = useCallback(() => {
    setRepeatMode((prev) => {
      if (prev === 'off') return 'all';
      if (prev === 'all') return 'one';
      return 'off';
    });
  }, []);

  const toggleFavorite = useCallback((songId) => {
    setFavorites((prev) =>
      prev.includes(songId) ? prev.filter((id) => id !== songId) : [...prev, songId]
    );
  }, []);

  const createPlaylist = useCallback((details) => {
    const playlist = {
      id: `playlist-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name: details.name.trim(),
      description: details.description.trim(),
      cover: details.cover,
      songIds: [],
    };
    setPlaylists((prev) => [...prev, playlist]);
    return playlist;
  }, []);

  const updatePlaylist = useCallback((playlistId, details) => {
    setPlaylists((prev) =>
      prev.map((playlist) =>
        playlist.id === playlistId
          ? {
              ...playlist,
              name: details.name.trim(),
              description: details.description.trim(),
              cover: details.cover,
            }
          : playlist
      )
    );
  }, []);

  const deletePlaylist = useCallback((playlistId) => {
    setPlaylists((prev) => prev.filter((playlist) => playlist.id !== playlistId));
    if (queueSongIdsRef.current?.playlistId === playlistId) {
      queueSongIdsRef.current = null;
    }
  }, []);

  const addSongToPlaylist = useCallback((playlistId, songId) => {
    if (!SONGS.some((song) => song.id === songId)) return;
    const activeQueue = queueSongIdsRef.current;
    if (
      activeQueue?.playlistId === playlistId &&
      !activeQueue.songIds.includes(songId)
    ) {
      queueSongIdsRef.current = {
        ...activeQueue,
        songIds: [...activeQueue.songIds, songId],
      };
    }
    setPlaylists((prev) =>
      prev.map((playlist) =>
        playlist.id === playlistId && !playlist.songIds.includes(songId)
          ? { ...playlist, songIds: [...playlist.songIds, songId] }
          : playlist
      )
    );
  }, []);

  const removeSongFromPlaylist = useCallback((playlistId, songId) => {
    const activeQueue = queueSongIdsRef.current;
    if (activeQueue?.playlistId === playlistId) {
      const songIds = activeQueue.songIds.filter((id) => id !== songId);
      queueSongIdsRef.current = songIds.length
        ? { ...activeQueue, songIds }
        : null;
    }
    setPlaylists((prev) =>
      prev.map((playlist) =>
        playlist.id === playlistId
          ? { ...playlist, songIds: playlist.songIds.filter((id) => id !== songId) }
          : playlist
      )
    );
  }, []);

  const selectPlaylistSong = useCallback(
    (playlist, songId) => {
      if (!playlist) return;
      const songIds = [...new Set(playlist.songIds)].filter((id) =>
        SONGS.some((song) => song.id === id)
      );
      if (!songIds.includes(songId)) return;
      queueSongIdsRef.current = { playlistId: playlist.id, songIds };
      shuffleHistoryRef.current = [];
      if (currentSongRef.current?.id === songId) {
        togglePlayPause();
        return;
      }
      const target = SONGS.find((song) => song.id === songId);
      if (target) playSong(target, true);
    },
    [playSong, togglePlayPause]
  );

  const playPlaylist = useCallback(
    (playlist, songId) => {
      if (!playlist) return;
      const songIds = [...new Set(playlist.songIds)].filter((id) =>
        SONGS.some((song) => song.id === id)
      );
      if (songIds.length === 0) return;
      const targetId = songIds.includes(songId) ? songId : songIds[0];
      const target = SONGS.find((song) => song.id === targetId);
      shuffleHistoryRef.current = [];
      queueSongIdsRef.current = { playlistId: playlist.id, songIds };
      if (target) playSong(target, true);
    },
    [playSong]
  );

  const retryCurrentSong = useCallback(() => {
    const activeSong = currentSongRef.current;
    if (activeSong) playSong(activeSong, Boolean(queueSongIdsRef.current));
  }, [playSong]);

  const isFavorite = useCallback(
    (songId) => favorites.includes(songId),
    [favorites]
  );

  const dismissError = useCallback(() => setError(null), []);

  // Attach single persistent audio listeners once
  useEffect(() => {
    const audio = getAudio();

    // Load initial track metadata cleanly without autoplaying
    if (!audio.src) {
      audio.src = currentSongRef.current.url;
    }

    const handleLoadStart = () => {
      if (!audio.paused) {
        setIsLoading(true);
      }
    };

    const handleLoadedMetadata = () => {
      const dur = Number.isFinite(audio.duration) ? audio.duration : 0;
      setDuration(dur);
      if (dur > 0 && currentSongRef.current) {
        setDurationsById((prev) => ({
          ...prev,
          [currentSongRef.current.id]: dur,
        }));
      }
    };

    const handleCanPlay = () => {
      setIsLoading(false);
    };

    const handleWaiting = () => {
      if (!audio.paused) {
        setIsLoading(true);
      }
    };

    const handlePlaying = () => {
      setIsLoading(false);
      setIsPlaying(true);
      setError(null);
    };

    const handlePlay = () => {
      setIsPlaying(true);
    };

    const handlePause = () => {
      setIsPlaying(false);
      setIsLoading(false);
    };

    const handleTimeUpdate = () => {
      if (!isSeekingRef.current) {
        setCurrentTime(audio.currentTime || 0);
      }
    };

    const handleEnded = () => {
      if (repeatModeRef.current === 'one') {
        audio.currentTime = 0;
        audio.play().catch(() => {
          setIsPlaying(false);
        });
        return;
      }
      playNext(true);
    };

    const handleError = () => {
      // Ignore transient abort errors during rapid source swaps
      if (audio.error && audio.error.code === MediaError.MEDIA_ERR_ABORTED) return;
      setIsLoading(false);
      setIsPlaying(false);
      setError(getMediaErrorMessage(audio.error));
    };

    audio.addEventListener('loadstart', handleLoadStart);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('durationchange', handleLoadedMetadata);
    audio.addEventListener('canplay', handleCanPlay);
    audio.addEventListener('waiting', handleWaiting);
    audio.addEventListener('playing', handlePlaying);
    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);

    return () => {
      audio.removeEventListener('loadstart', handleLoadStart);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('durationchange', handleLoadedMetadata);
      audio.removeEventListener('canplay', handleCanPlay);
      audio.removeEventListener('waiting', handleWaiting);
      audio.removeEventListener('playing', handlePlaying);
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
    };
  }, [getAudio, playNext]);

  // Global Spacebar play/pause shortcut when not focused on inputs
  useEffect(() => {
    const handleKeyDown = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || e.target?.isContentEditable) {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        togglePlayPause();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [togglePlayPause]);

  useEffect(
    () => () => {
      audioRef.current?.pause();
    },
    []
  );

  const value = useMemo(
    () => ({
      songs: SONGS,
      currentSong,
      isPlaying,
      isLoading,
      currentTime,
      duration,
      durationsById,
      volume,
      isMuted,
      isShuffle,
      repeatMode,
      favorites,
      playlists,
      error,
      playSong,
      selectOrToggleSong,
      togglePlayPause,
      playNext: () => playNext(false),
      playPrevious,
      seek,
      setSeeking,
      setVolume,
      toggleMute,
      toggleShuffle,
      cycleRepeat,
      toggleFavorite,
      isFavorite,
      createPlaylist,
      updatePlaylist,
      deletePlaylist,
      addSongToPlaylist,
      removeSongFromPlaylist,
      playPlaylist,
      selectPlaylistSong,
      retryCurrentSong,
      dismissError,
    }),
    [
      currentSong,
      isPlaying,
      isLoading,
      currentTime,
      duration,
      durationsById,
      volume,
      isMuted,
      isShuffle,
      repeatMode,
      favorites,
      playlists,
      error,
      playSong,
      selectOrToggleSong,
      togglePlayPause,
      playNext,
      playPrevious,
      seek,
      setSeeking,
      setVolume,
      toggleMute,
      toggleShuffle,
      cycleRepeat,
      toggleFavorite,
      isFavorite,
      createPlaylist,
      updatePlaylist,
      deletePlaylist,
      addSongToPlaylist,
      removeSongFromPlaylist,
      playPlaylist,
      selectPlaylistSong,
      retryCurrentSong,
      dismissError,
    ]
  );

  return (
    <AudioPlayerContext.Provider value={value}>
      {children}
    </AudioPlayerContext.Provider>
  );
}

export function useAudioPlayer() {
  const ctx = useContext(AudioPlayerContext);
  if (!ctx) {
    throw new Error('useAudioPlayer must be used within an AudioPlayerProvider');
  }
  return ctx;
}
