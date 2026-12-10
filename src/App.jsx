import { useState } from 'react';
import { AudioPlayerProvider } from './context/AudioPlayerContext';
import { useAuth } from './context/AuthContext';
import { MainContent } from './components/MainContent';
import { MobileNav } from './components/MobileNav';
import { PlayerBar } from './components/PlayerBar';
import { Sidebar } from './components/Sidebar';

export function App() {
  const { user } = useAuth();
  const [activeView, setActiveView] = useState('home');
  const [selectedPlaylistId, setSelectedPlaylistId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const handleNavigate = (view, playlistId = null) => {
    setActiveView(view);
    if (view === 'playlist-detail') setSelectedPlaylistId(playlistId);
  };

  return (
    <AudioPlayerProvider key={user.id} userId={user.id}>
      <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-[#f7f1ee] text-[#382f37]">
        {/* Top / Middle Workspace: Sidebar + Main Library */}
        <div className="flex flex-1 min-h-0 overflow-hidden">
          <Sidebar activeView={activeView} onNavigate={handleNavigate} />
          <MainContent
            activeView={activeView}
            onNavigate={handleNavigate}
            selectedPlaylistId={selectedPlaylistId}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
          />
        </div>

        {/* Bottom Persistent Player + Mobile Nav */}
        <div className="shrink-0">
          <PlayerBar />
          <MobileNav activeView={activeView} onNavigate={handleNavigate} />
        </div>
      </div>
    </AudioPlayerProvider>
  );
}

export default App;
