import React, { useState, useEffect, useMemo } from 'react';
import { SearchBar } from '../components/search/SearchBar';
import { SearchFilters } from '../components/search/SearchFilters';
import { PatentCard } from '../components/patents/PatentCard';
import { PatentDetailModal } from '../components/patents/PatentDetailModal';
import { LoadingState } from '../components/ui/LoadingState';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorState } from '../components/ui/ErrorState';
import { Sparkles, Binary, SlidersHorizontal } from 'lucide-react';

export function SearchPage({
  searchHook,
  onOpenPatentDetail,
  selectedPatent,
  onClosePatentDetail,
}) {
  const {
    query,
    setQuery,
    searchMode,
    setSearchMode,
    results,
    totalHits,
    executionTimeMs,
    loading,
    error,
    history,
    clearHistory,
    executeSearch,
  } = searchHook;

  const [sortBy, setSortBy] = useState('relevance');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Initial load if query was passed or empty
  useEffect(() => {
    if (results.length === 0 && !loading && !error && query.trim()) {
      executeSearch();
    }
  }, []);

  // Sort results client-side according to user choice
  const sortedResults = useMemo(() => {
    if (!results || results.length === 0) return [];
    const copy = [...results];

    if (sortBy === 'relevance') {
      return copy.sort((a, b) => b.score - a.score);
    } else if (sortBy === 'date_desc') {
      return copy.sort((a, b) => {
        const da = a.publication_date ? new Date(a.publication_date).getTime() : 0;
        const db = b.publication_date ? new Date(b.publication_date).getTime() : 0;
        return db - da;
      });
    } else if (sortBy === 'id_asc') {
      return copy.sort((a, b) => a.patent_id.localeCompare(b.patent_id));
    }
    return copy;
  }, [results, sortBy]);

  return (
    <div style={{ width: '100%', minHeight: '80vh', padding: '36px 28px 80px' }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
        {/* Top Search Controls Bar */}
        <div style={{ marginBottom: '36px' }}>
          <SearchBar
            query={query}
            setQuery={setQuery}
            searchMode={searchMode}
            setSearchMode={setSearchMode}
            onSearch={() => executeSearch()}
            loading={loading}
          />
        </div>

        {/* Mobile Filter Toggle */}
        <div style={{ display: 'none', marginBottom: '16px' }} className="mobile-filter-toggle">
          <button
            onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 16px',
              borderRadius: '8px',
              background: 'rgba(255, 255, 255, 0.08)',
              color: '#FFFFFF',
              fontSize: '0.86rem',
            }}
          >
            <SlidersHorizontal size={15} />
            <span>{mobileFilterOpen ? 'Hide Controls' : 'Show Controls & History'}</span>
          </button>
        </div>

        {/* Main Grid: Filters Sidebar + Results Feed */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '280px 1fr',
          gap: '32px',
          alignItems: 'flex-start',
        }} className="search-grid">
          {/* Left Sidebar */}
          <div className={mobileFilterOpen ? 'sidebar-open' : 'sidebar-normal'}>
            <SearchFilters
              history={history}
              onSelectHistory={(q, mode) => {
                setQuery(q);
                setSearchMode(mode);
                executeSearch(q, mode);
              }}
              onClearHistory={clearHistory}
              sortBy={sortBy}
              setSortBy={setSortBy}
              totalHits={totalHits}
              executionTimeMs={executionTimeMs}
            />
          </div>

          {/* Right Main Results Section */}
          <main style={{ width: '100%' }}>
            {/* Results Meta Header */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '20px',
              paddingBottom: '14px',
              borderBottom: '1px solid rgba(255, 255, 255, 0.07)',
              flexWrap: 'wrap',
              gap: '12px',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '1.05rem', fontWeight: 600, color: '#FFFFFF' }}>
                  {loading
                    ? 'Executing query...'
                    : `Search Results (${totalHits} ${totalHits === 1 ? 'patent' : 'patents'})`}
                </span>
                {!loading && totalHits > 0 && (
                  <span style={{
                    fontSize: '0.78rem',
                    color: '#C4B5FD',
                    background: 'rgba(139, 92, 246, 0.12)',
                    padding: '2px 8px',
                    borderRadius: '9999px',
                    border: '1px solid rgba(139, 92, 246, 0.25)',
                  }}>
                    {executionTimeMs.toFixed(2)} ms
                  </span>
                )}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', color: '#64748B' }}>
                <span>Active Algorithm:</span>
                <span style={{
                  color: searchMode === 'boolean' ? '#38BDF8' : '#A78BFA',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                }}>
                  {searchMode === 'boolean' ? <Binary size={13} /> : <Sparkles size={13} />}
                  {searchMode === 'boolean' ? 'Discrete Boolean Logic' : 'TF-IDF Statistical Ranking'}
                </span>
              </div>
            </div>

            {/* Content States */}
            {loading && <LoadingState />}

            {!loading && error && (
              <ErrorState error={error} onRetry={() => executeSearch()} />
            )}

            {!loading && !error && sortedResults.length === 0 && (
              <EmptyState
                title={query ? 'No matching patent documents' : 'Ready to search the patent corpus'}
                description={
                  query
                    ? 'Try broadening your search terms or checking Boolean operators.'
                    : 'Enter technical keywords or Boolean expressions above to retrieve indexed patents.'
                }
              />
            )}

            {!loading && !error && sortedResults.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                {sortedResults.map((patent) => (
                  <PatentCard
                    key={patent.patent_id}
                    patent={patent}
                    searchType={searchMode}
                    onSelect={() => onOpenPatentDetail(patent)}
                  />
                ))}
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Patent Detail Modal */}
      {selectedPatent && (
        <PatentDetailModal
          patent={selectedPatent}
          onClose={onClosePatentDetail}
        />
      )}

      <style>{`
        @media (max-width: 900px) {
          .search-grid {
            grid-template-columns: 1fr !important;
          }
          .mobile-filter-toggle {
            display: block !important;
          }
          .sidebar-normal {
            display: none !important;
          }
          .sidebar-open {
            display: block !important;
          }
        }
      `}</style>
    </div>
  );
}
