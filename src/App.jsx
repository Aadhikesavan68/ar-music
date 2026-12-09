import { useState } from 'react';
import { AudioPlayerProvider } from './context/AudioPlayerContext';
import { MainContent } from './components/MainContent';
import { MobileNav } from './components/MobileNav';
import { PlayerBar } from './components/PlayerBar';
import { Sidebar } from './components/Sidebar';

export function App() {
  const [activeView, setActiveView] = useState('home'); // 'home' | 'search' | 'favorites'
  const [searchQuery, setSearchQuery] = useState('');

  const handleNavigate = (view) => {
    setActiveView(view);
  };

  return (
    <AudioPlayerProvider>
      <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-[#050508] text-white">
        {/* Top / Middle Workspace: Sidebar + Main Library */}
        <div className="flex flex-1 min-h-0 overflow-hidden">
          <Sidebar activeView={activeView} onNavigate={handleNavigate} />
          <MainContent
            activeView={activeView}
            onNavigate={handleNavigate}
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
