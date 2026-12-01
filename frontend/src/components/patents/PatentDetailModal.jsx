import React, { useEffect, useState } from 'react';
import { X, Building, Calendar, Users, ExternalLink, FileText, Sparkles, CheckCircle2 } from 'lucide-react';
import { formatDate } from '../../utils/helpers';
import { searchApi } from '../../services/api';

export function PatentDetailModal({ patent, onClose, matchedTerms = [] }) {
  const [fullDoc, setFullDoc] = useState(patent);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // If description is missing or short, fetch complete record from Engine 1
    if (patent?.patent_id && (!patent.description || patent.description.length < 50)) {
      setLoading(true);
      searchApi
        .getPatentById(patent.patent_id)
        .then((data) => {
          setFullDoc((prev) => ({ ...prev, ...data }));
        })
        .catch((err) => console.warn('Could not fetch full patent details:', err))
        .finally(() => setLoading(false));
    } else {
      setFullDoc(patent);
    }
  }, [patent]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!patent) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(3, 4, 8, 0.85)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        animation: 'fadeIn 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards',
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '860px',
          maxHeight: '88vh',
          backgroundColor: '#0C0E18',
          border: '1px solid rgba(255, 255, 255, 0.14)',
          borderRadius: '24px',
          boxShadow: '0 32px 80px rgba(0, 0, 0, 0.9), 0 0 40px rgba(139, 92, 246, 0.15)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{
          padding: '24px 32px 18px',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: '20px',
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
              <span style={{
                fontSize: '0.8rem',
                fontWeight: 700,
                color: '#A78BFA',
                backgroundColor: 'rgba(167, 139, 250, 0.14)',
                border: '1px solid rgba(167, 139, 250, 0.3)',
                padding: '3px 10px',
                borderRadius: '6px',
              }}>
                {fullDoc.patent_id}
              </span>
              <span style={{ fontSize: '0.8rem', color: '#64748B' }}>Verified Patent Record</span>
            </div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#FFFFFF', lineHeight: 1.35, letterSpacing: '-0.02em' }}>
              {fullDoc.title}
            </h2>
          </div>

          <button
            onClick={onClose}
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '50%',
              background: 'rgba(255, 255, 255, 0.08)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              color: '#94A3B8',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              flexShrink: 0,
              transition: 'all 0.2s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.18)';
              e.currentTarget.style.color = '#FFFFFF';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
              e.currentTarget.style.color = '#94A3B8';
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Content Body */}
        <div style={{ padding: '28px 32px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '26px' }}>
          {/* Metadata Cards Grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '14px',
            background: 'rgba(255, 255, 255, 0.03)',
            padding: '16px',
            borderRadius: '16px',
            border: '1px solid rgba(255, 255, 255, 0.06)',
          }}>
            <div>
              <span style={{ display: 'block', fontSize: '0.75rem', color: '#64748B', marginBottom: '4px' }}>Applicant</span>
              <span style={{ fontSize: '0.9rem', fontWeight: 500, color: '#CBD5E1', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Building size={14} color="#8B5CF6" /> {fullDoc.applicant || 'N/A'}
              </span>
            </div>

            <div>
              <span style={{ display: 'block', fontSize: '0.75rem', color: '#64748B', marginBottom: '4px' }}>Publication Date</span>
              <span style={{ fontSize: '0.9rem', fontWeight: 500, color: '#CBD5E1', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Calendar size={14} color="#8B5CF6" /> {formatDate(fullDoc.publication_date)}
              </span>
            </div>

            <div>
              <span style={{ display: 'block', fontSize: '0.75rem', color: '#64748B', marginBottom: '4px' }}>Inventors</span>
              <span style={{ fontSize: '0.9rem', fontWeight: 500, color: '#CBD5E1', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Users size={14} color="#8B5CF6" />
                {Array.isArray(fullDoc.inventors) && fullDoc.inventors.length > 0
                  ? fullDoc.inventors.join(', ')
                  : 'N/A'}
              </span>
            </div>
          </div>

          {/* Abstract */}
          <div>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 600, color: '#E2E8F0', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FileText size={16} color="#A78BFA" /> Abstract
            </h3>
            <p style={{
              fontSize: '0.95rem',
              lineHeight: 1.7,
              color: '#CBD5E1',
              background: 'rgba(0, 0, 0, 0.25)',
              padding: '18px 20px',
              borderRadius: '12px',
              borderLeft: '4px solid #8B5CF6',
            }}>
              {fullDoc.abstract}
            </p>
          </div>

          {/* Description */}
          {fullDoc.description && (
            <div>
              <h3 style={{ fontSize: '0.95rem', fontWeight: 600, color: '#E2E8F0', marginBottom: '10px' }}>
                Full Description & Technical Disclosures
              </h3>
              <div style={{
                fontSize: '0.92rem',
                lineHeight: 1.75,
                color: '#94A3B8',
                maxHeight: '340px',
                overflowY: 'auto',
                padding: '16px 20px',
                background: 'rgba(255, 255, 255, 0.02)',
                borderRadius: '12px',
                border: '1px solid rgba(255, 255, 255, 0.05)',
                whiteSpace: 'pre-line',
              }}>
                {fullDoc.description}
              </div>
            </div>
          )}

          {/* Footer Actions */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingTop: '16px',
            borderTop: '1px solid rgba(255, 255, 255, 0.08)',
          }}>
            <button
              onClick={onClose}
              style={{
                padding: '10px 22px',
                borderRadius: '10px',
                background: 'rgba(255, 255, 255, 0.08)',
                color: '#FFFFFF',
                fontSize: '0.88rem',
                fontWeight: 500,
              }}
            >
              Back to Results
            </button>

            {fullDoc.source_url && (
              <a
                href={fullDoc.source_url}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '10px 22px',
                  borderRadius: '10px',
                  background: '#8B5CF6',
                  color: '#FFFFFF',
                  fontSize: '0.88rem',
                  fontWeight: 600,
                  boxShadow: '0 0 20px rgba(139, 92, 246, 0.4)',
                }}
              >
                <span>Open Official Filing</span>
                <ExternalLink size={14} />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
