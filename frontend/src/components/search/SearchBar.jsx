import React from 'react';
import { Search, Sparkles, Binary } from 'lucide-react';

export function SearchBar({
  query,
  setQuery,
  searchMode,
  setSearchMode,
  onSearch,
  loading,
  placeholder,
  autoFocus = false,
}) {
  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch();
  };

  return (
    <div style={{ width: '100%', maxWidth: '840px', margin: '0 auto' }}>
      {/* Mode Switcher Tabs */}
      <div style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '4px',
        padding: '4px',
        background: 'rgba(255, 255, 255, 0.05)',
        border: '1px solid rgba(255, 255, 255, 0.09)',
        borderRadius: '9999px',
        marginBottom: '14px',
      }}>
        <button
          type="button"
          onClick={() => setSearchMode('tfidf')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '6px 16px',
            borderRadius: '9999px',
            fontSize: '0.84rem',
            fontWeight: 500,
            color: searchMode === 'tfidf' ? '#05060B' : '#94A3B8',
            backgroundColor: searchMode === 'tfidf' ? '#FFFFFF' : 'transparent',
            transition: 'all 0.2s ease',
          }}
        >
          <Sparkles size={14} color={searchMode === 'tfidf' ? '#8B5CF6' : 'currentColor'} />
          <span>TF-IDF Ranked Search</span>
        </button>

        <button
          type="button"
          onClick={() => setSearchMode('boolean')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '6px 16px',
            borderRadius: '9999px',
            fontSize: '0.84rem',
            fontWeight: 500,
            color: searchMode === 'boolean' ? '#05060B' : '#94A3B8',
            backgroundColor: searchMode === 'boolean' ? '#FFFFFF' : 'transparent',
            transition: 'all 0.2s ease',
          }}
        >
          <Binary size={14} color={searchMode === 'boolean' ? '#8B5CF6' : 'currentColor'} />
          <span>Boolean Search (AND, OR, NOT)</span>
        </button>
      </div>

      {/* Main Input Box */}
      <form onSubmit={handleSubmit} style={{ position: 'relative', width: '100%' }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          background: 'rgba(18, 20, 32, 0.85)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          border: '1px solid rgba(255, 255, 255, 0.14)',
          borderRadius: '18px',
          padding: '8px 10px 8px 18px',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4), 0 0 24px rgba(139, 92, 246, 0.08)',
          transition: 'all 0.25s ease',
        }}>
          <Search size={20} color="#94A3B8" style={{ flexShrink: 0 }} />

          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              placeholder ||
              (searchMode === 'tfidf'
                ? 'Search technologies, keywords or concepts (e.g. solid-state battery silicon)...'
                : 'Enter Boolean query (e.g. solar AND cell NOT liquid)...')
            }
            autoFocus={autoFocus}
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              outline: 'none',
              color: '#FFFFFF',
              fontSize: '1.02rem',
              fontFamily: 'inherit',
            }}
          />

          <button
            type="submit"
            disabled={loading || !query.trim()}
            style={{
              height: '44px',
              padding: '0 24px',
              background: query.trim() ? '#8B5CF6' : 'rgba(255, 255, 255, 0.1)',
              color: '#FFFFFF',
              borderRadius: '12px',
              fontWeight: 600,
              fontSize: '0.92rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              cursor: query.trim() ? 'pointer' : 'default',
              transition: 'all 0.2s ease',
              boxShadow: query.trim() ? '0 0 20px rgba(139, 92, 246, 0.4)' : 'none',
            }}
          >
            {loading ? (
              <span>Searching...</span>
            ) : (
              <>
                <span>Search</span>
                <Search size={15} />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
