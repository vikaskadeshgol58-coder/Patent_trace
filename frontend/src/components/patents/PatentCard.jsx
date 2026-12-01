import React from 'react';
import { FileText, Calendar, Building, ExternalLink, ArrowRight } from 'lucide-react';
import { highlightSnippet, formatDate } from '../../utils/helpers';

export function PatentCard({ patent, searchType, onSelect }) {
  const isBoolean = searchType === 'boolean';

  return (
    <article
      style={{
        background: 'rgba(18, 20, 32, 0.75)',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        borderRadius: '16px',
        padding: '24px',
        display: 'flex',
        flexDirection: 'column',
        gap: '14px',
        transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
        cursor: 'pointer',
        position: 'relative',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.25)',
      }}
      onClick={() => onSelect(patent)}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = 'rgba(24, 27, 44, 0.9)';
        e.currentTarget.style.borderColor = 'rgba(167, 139, 250, 0.35)';
        e.currentTarget.style.transform = 'translateY(-2px)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = 'rgba(18, 20, 32, 0.75)';
        e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
        e.currentTarget.style.transform = 'none';
      }}
    >
      {/* Top Header: ID Badge & Score Badge */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{
            fontSize: '0.78rem',
            fontWeight: 700,
            color: '#A78BFA',
            backgroundColor: 'rgba(167, 139, 250, 0.14)',
            border: '1px solid rgba(167, 139, 250, 0.25)',
            padding: '3px 10px',
            borderRadius: '6px',
            letterSpacing: '0.04em',
          }}>
            {patent.patent_id}
          </span>
          <span style={{ fontSize: '0.78rem', color: '#64748B' }}>Patent Document</span>
        </div>

        {/* Score Badge */}
        <div>
          {isBoolean ? (
            <span style={{
              fontSize: '0.75rem',
              fontWeight: 600,
              color: '#34D399',
              backgroundColor: 'rgba(52, 211, 153, 0.1)',
              padding: '3px 10px',
              borderRadius: '9999px',
            }}>
              Boolean Match (100%)
            </span>
          ) : (
            <span style={{
              fontSize: '0.75rem',
              fontWeight: 600,
              color: '#38BDF8',
              backgroundColor: 'rgba(56, 189, 248, 0.1)',
              padding: '3px 10px',
              borderRadius: '9999px',
            }}>
              Score: {patent.score.toFixed(4)}
            </span>
          )}
        </div>
      </div>

      {/* Patent Title */}
      <h3 style={{
        fontSize: '1.18rem',
        fontWeight: 600,
        color: '#FFFFFF',
        lineHeight: 1.4,
        letterSpacing: '-0.015em',
      }}>
        {patent.title}
      </h3>

      {/* Verbatim Snippet */}
      {patent.snippet && (
        <p style={{
          fontSize: '0.9rem',
          lineHeight: 1.6,
          color: '#94A3B8',
          backgroundColor: 'rgba(0, 0, 0, 0.25)',
          padding: '12px 14px',
          borderRadius: '10px',
          borderLeft: '3px solid #8B5CF6',
        }}>
          {highlightSnippet(patent.snippet, patent.matched_terms)}
        </p>
      )}

      {/* Footer Metadata */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '12px',
        fontSize: '0.8rem',
        color: '#64748B',
        paddingTop: '10px',
        borderTop: '1px solid rgba(255, 255, 255, 0.05)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
          {patent.applicant && (
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Building size={14} color="#94A3B8" />
              <span>{patent.applicant}</span>
            </span>
          )}
          {patent.publication_date && (
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Calendar size={14} color="#94A3B8" />
              <span>{formatDate(patent.publication_date)}</span>
            </span>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {patent.source_url && (
            <a
              href={patent.source_url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                color: '#C4B5FD',
                transition: 'color 0.2s',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = '#FFFFFF')}
              onMouseLeave={(e) => (e.currentTarget.style.color = '#C4B5FD')}
            >
              <span>Source</span>
              <ExternalLink size={13} />
            </a>
          )}
          <span style={{
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            color: '#8B5CF6',
            fontWeight: 500,
          }}>
            <span>Inspect</span>
            <ArrowRight size={14} />
          </span>
        </div>
      </div>
    </article>
  );
}
