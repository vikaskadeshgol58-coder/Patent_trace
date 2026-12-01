import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

export function ErrorState({ error, onRetry }) {
  return (
    <div style={{
      padding: '48px 24px',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      textAlign: 'center',
      background: 'rgba(239, 68, 68, 0.06)',
      border: '1px solid rgba(239, 68, 68, 0.2)',
      borderRadius: '20px',
      maxWidth: '640px',
      margin: '24px auto',
    }}>
      <div style={{
        width: '50px',
        height: '50px',
        borderRadius: '50%',
        background: 'rgba(239, 68, 68, 0.15)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: '14px',
      }}>
        <AlertTriangle size={24} color="#EF4444" />
      </div>
      <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#FCA5A5', marginBottom: '8px' }}>
        Search Error Encountered
      </h3>
      <p style={{ fontSize: '0.88rem', color: '#F87171', maxWidth: '440px', marginBottom: '20px', lineHeight: 1.5 }}>
        {error}
      </p>
      {onRetry && (
        <button
          onClick={onRetry}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '8px 20px',
            borderRadius: '9999px',
            background: 'rgba(239, 68, 68, 0.2)',
            border: '1px solid rgba(239, 68, 68, 0.4)',
            color: '#FFFFFF',
            fontSize: '0.86rem',
            fontWeight: 500,
          }}
        >
          <RefreshCw size={14} />
          <span>Retry Search</span>
        </button>
      )}
    </div>
  );
}
