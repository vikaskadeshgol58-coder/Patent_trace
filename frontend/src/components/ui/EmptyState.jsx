import React from 'react';
import { SearchX } from 'lucide-react';

export function EmptyState({ title = 'No matching patents found', description = 'Try adjusting your query terms, checking for typos, or switching between Boolean and TF-IDF modes.' }) {
  return (
    <div style={{
      padding: '72px 24px',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      textAlign: 'center',
      background: 'rgba(18, 20, 32, 0.4)',
      border: '1px dashed rgba(255, 255, 255, 0.12)',
      borderRadius: '20px',
      maxWidth: '640px',
      margin: '24px auto',
    }}>
      <div style={{
        width: '56px',
        height: '56px',
        borderRadius: '50%',
        background: 'rgba(255, 255, 255, 0.05)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: '16px',
      }}>
        <SearchX size={26} color="#94A3B8" />
      </div>
      <h3 style={{ fontSize: '1.15rem', fontWeight: 600, color: '#FFFFFF', marginBottom: '8px' }}>
        {title}
      </h3>
      <p style={{ fontSize: '0.9rem', color: '#64748B', lineHeight: 1.5, maxWidth: '420px' }}>
        {description}
      </p>
    </div>
  );
}
