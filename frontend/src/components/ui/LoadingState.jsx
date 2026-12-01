import React from 'react';
import { Loader2 } from 'lucide-react';

export function LoadingState({ message = 'Querying Inverted Index and calculating TF-IDF scores...' }) {
  return (
    <div style={{
      padding: '64px 20px',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '16px',
      color: '#94A3B8',
    }}>
      <div style={{
        width: '44px',
        height: '44px',
        borderRadius: '50%',
        background: 'rgba(139, 92, 246, 0.1)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        <Loader2 size={24} color="#8B5CF6" style={{ animation: 'spin 1s linear infinite' }} />
      </div>
      <p style={{ fontSize: '0.94rem', fontWeight: 500, color: '#CBD5E1' }}>{message}</p>
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
