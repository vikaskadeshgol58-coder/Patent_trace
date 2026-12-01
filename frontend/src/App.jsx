import React, { useState, useEffect } from 'react';
import { Navbar } from './components/navbar/Navbar';
import { Footer } from './components/footer/Footer';
import { LandingPage } from './pages/LandingPage';
import { SearchPage } from './pages/SearchPage';
import { PatentDetailModal } from './components/patents/PatentDetailModal';
import { AuthModal } from './components/auth/AuthModal';
import BenchmarkModal from './pages/BenchmarkModal';
import { useSearch } from './hooks/useSearch';

const USER_STORAGE_KEY = 'patent_trace_user_session';

export default function App() {
  const [activePage, setActivePage] = useState('landing'); // 'landing' | 'search'
  const [selectedPatent, setSelectedPatent] = useState(null);
  const [isBenchmarkOpen, setIsBenchmarkOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('signup'); // 'signup' | 'login'
  const [user, setUser] = useState(null);

  // Restore user session on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(USER_STORAGE_KEY);
      if (stored) {
        setUser(JSON.parse(stored));
      }
    } catch (e) {
      console.warn('Could not read user session:', e);
    }
  }, []);

  const handleOpenAuth = (mode = 'signup') => {
    setAuthMode(mode);
    setAuthModalOpen(true);
  };

  const handleLoginSuccess = (userData) => {
    setUser(userData);
    try {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(userData));
    } catch (e) {}
  };

  const handleSignOut = () => {
    setUser(null);
    try {
      localStorage.removeItem(USER_STORAGE_KEY);
    } catch (e) {}
  };

  // Shared search hook manages state across landing search bar and search page
  const searchHook = useSearch('', 'tfidf');

  const handleTriggerSearch = (query, mode) => {
    if (query !== undefined) searchHook.setQuery(query);
    if (mode !== undefined) searchHook.setSearchMode(mode);
    searchHook.executeSearch(query, mode);
    setActivePage('search');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      backgroundColor: '#06070D',
      color: '#F8FAFC',
      fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
    }}>
      {/* Universal Glassmorphic Navbar */}
      <Navbar 
        activePage={activePage} 
        setActivePage={setActivePage} 
        onOpenBenchmarks={() => setIsBenchmarkOpen(true)}
        onOpenAuth={handleOpenAuth}
        user={user}
        onSignOut={handleSignOut}
      />

      {/* Main Content Area */}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {activePage === 'landing' ? (
          <LandingPage 
            onTriggerSearch={handleTriggerSearch}
            onOpenBenchmarks={() => setIsBenchmarkOpen(true)}
          />
        ) : (
          <SearchPage 
            searchHook={searchHook}
            onOpenPatentDetail={(patent) => setSelectedPatent(patent)}
            selectedPatent={selectedPatent}
            onClosePatentDetail={() => setSelectedPatent(null)}
          />
        )}
      </main>

      {/* Universal Footer */}
      <Footer onOpenBenchmarks={() => setIsBenchmarkOpen(true)} />

      {/* Performance Benchmarks Modal */}
      <BenchmarkModal 
        isOpen={isBenchmarkOpen} 
        onClose={() => setIsBenchmarkOpen(false)} 
      />

      {/* Patent Document Inspector Modal */}
      <PatentDetailModal 
        patent={selectedPatent} 
        isOpen={Boolean(selectedPatent)} 
        onClose={() => setSelectedPatent(null)} 
      />

      {/* Aurora Two-Column Registration & Sign-In Modal */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        initialMode={authMode}
        onLoginSuccess={handleLoginSuccess}
      />
    </div>
  );
}

