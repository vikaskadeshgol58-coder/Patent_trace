import React from 'react';
import { Clock, Filter, Trash2, SlidersHorizontal } from 'lucide-react';

export function SearchFilters({
  history = [],
  onSelectHistory,
  onClearHistory,
  sortBy,
  setSortBy,
  totalHits,
  executionTimeMs,
}) {
  return (
    <aside style={{
      width: '100%',
      display: 'flex',
      flexDirection: 'column',
      gap: '24px',
    }}>
      {/* Search Diagnostics Box */}
      <div style={{
        background: 'rgba(18, 20, 32, 0.65)',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        borderRadius: '16px',
        padding: '20px',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
          <SlidersHorizontal size={16} color="#A78BFA" />
          <h3 style={{ fontSize: '0.9rem', fontWeight: 600, color: '#FFFFFF', letterSpacing: '0.02em' }}>
            Search Controls
          </h3>
        </div>

        {/* Sort selector */}
        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', fontSize: '0.78rem', color: '#94A3B8', marginBottom: '6px' }}>
            Sort Results By
          </label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            style={{
              width: '100%',
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              borderRadius: '8px',
              color: '#FFFFFF',
              padding: '8px 12px',
              fontSize: '0.86rem',
              outline: 'none',
              cursor: 'pointer',
            }}
          >
            <option value="relevance" style={{ background: '#0E0F19' }}>Relevance Score (Highest First)</option>
            <option value="date_desc" style={{ background: '#0E0F19' }}>Publication Date (Newest First)</option>
            <option value="id_asc" style={{ background: '#0E0F19' }}>Patent ID (Ascending)</option>
          </select>
        </div>

        {/* Stats Pill */}
        <div style={{
          padding: '10px 12px',
          background: 'rgba(139, 92, 246, 0.08)',
          border: '1px solid rgba(139, 92, 246, 0.2)',
          borderRadius: '10px',
          fontSize: '0.8rem',
          color: '#C4B5FD',
          display: 'flex',
          justifyContent: 'space-between',
        }}>
          <span>Total Hits: <strong>{totalHits}</strong></span>
          <span>Latency: <strong>{executionTimeMs.toFixed(2)} ms</strong></span>
        </div>
      </div>

      {/* Search History */}
      {history.length > 0 && (
        <div style={{
          background: 'rgba(18, 20, 32, 0.65)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: '16px',
          padding: '20px',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Clock size={16} color="#A78BFA" />
              <h3 style={{ fontSize: '0.9rem', fontWeight: 600, color: '#FFFFFF' }}>Recent Searches</h3>
            </div>
            <button
              onClick={onClearHistory}
              title="Clear search history"
              style={{
                color: '#64748B',
                padding: '4px',
                borderRadius: '4px',
                display: 'flex',
                alignItems: 'center',
                transition: 'color 0.2s',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = '#F87171')}
              onMouseLeave={(e) => (e.currentTarget.style.color = '#64748B')}
            >
              <Trash2 size={14} />
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {history.slice(0, 6).map((item, idx) => (
              <button
                key={idx}
                onClick={() => onSelectHistory(item.query, item.mode)}
                style={{
                  textAlign: 'left',
                  padding: '8px 12px',
                  borderRadius: '8px',
                  background: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid rgba(255, 255, 255, 0.06)',
                  color: '#CBD5E1',
                  fontSize: '0.82rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '8px',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
                  e.currentTarget.style.color = '#FFFFFF';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.03)';
                  e.currentTarget.style.color = '#CBD5E1';
                }}
              >
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {item.query}
                </span>
                <span style={{
                  fontSize: '0.7rem',
                  color: item.mode === 'boolean' ? '#38BDF8' : '#A78BFA',
                  background: item.mode === 'boolean' ? 'rgba(56, 189, 248, 0.1)' : 'rgba(167, 139, 250, 0.1)',
                  padding: '2px 6px',
                  borderRadius: '4px',
                  flexShrink: 0,
                }}>
                  {item.mode === 'boolean' ? 'BOOL' : 'TFIDF'}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </aside>
  );
}
