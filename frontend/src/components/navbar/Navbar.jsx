import React, { useState } from 'react';
import { Search, Shield, Cpu, Menu, X, ArrowUpRight } from 'lucide-react';

export function Navbar({ activePage, setActivePage, onOpenBenchmarks, onOpenAuth, user, onSignOut }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { id: 'landing', label: 'Home' },
    { id: 'search', label: 'Explore Patents' },
  ];

  return (
    <header style={{
      position: 'sticky',
      top: 0,
      zIndex: 100,
      width: '100%',
      backdropFilter: 'blur(18px)',
      WebkitBackdropFilter: 'blur(18px)',
      backgroundColor: 'rgba(6, 7, 13, 0.75)',
      borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
      padding: '0 28px',
    }}>
      <div style={{
        maxWidth: '1280px',
        margin: '0 auto',
        height: '68px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        {/* Brand Logo */}
        <div 
          onClick={() => setActivePage('landing')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            cursor: 'pointer',
            userSelect: 'none',
          }}
        >
          <div style={{
            width: '34px',
            height: '34px',
            borderRadius: '10px',
            background: 'linear-gradient(135deg, #8B5CF6, #6D28D9)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 16px rgba(139, 92, 246, 0.35)',
          }}>
            <Cpu size={18} color="#FFFFFF" />
          </div>
          <span style={{
            fontSize: '1.2rem',
            fontWeight: 700,
            letterSpacing: '-0.025em',
            color: '#FFFFFF',
          }}>
            Patent <span style={{ color: '#A78BFA' }}>Trace</span>
          </span>
        </div>

        {/* Center Desktop Links */}
        <nav style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          background: 'rgba(255, 255, 255, 0.04)',
          border: '1px solid rgba(255, 255, 255, 0.07)',
          padding: '4px 6px',
          borderRadius: '9999px',
        }} className="desktop-only">
          {navLinks.map((link) => {
            const isActive = activePage === link.id;
            return (
              <button
                key={link.id}
                onClick={() => setActivePage(link.id)}
                style={{
                  padding: '7px 18px',
                  borderRadius: '9999px',
                  fontSize: '0.88rem',
                  fontWeight: 500,
                  color: isActive ? '#FFFFFF' : '#94A3B8',
                  backgroundColor: isActive ? 'rgba(255, 255, 255, 0.1)' : 'transparent',
                  transition: 'all 0.2s ease',
                }}
              >
                {link.label}
              </button>
            );
          })}

          {/* Performance Benchmarks Action */}
          <button
            onClick={onOpenBenchmarks}
            style={{
              padding: '7px 18px',
              borderRadius: '9999px',
              fontSize: '0.88rem',
              fontWeight: 500,
              color: '#C4B5FD',
              backgroundColor: 'rgba(139, 92, 246, 0.12)',
              border: '1px solid rgba(139, 92, 246, 0.25)',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <span>Benchmarks</span>
          </button>
        </nav>

        {/* Right CTA Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }} className="desktop-only">
          {user ? (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              padding: '4px 12px 4px 6px',
              borderRadius: '9999px',
            }}>
              <div style={{
                width: '28px',
                height: '28px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #8B5CF6, #6D28D9)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '0.78rem',
                fontWeight: 700,
                color: '#FFFFFF',
              }}>
                {user.name ? user.name.charAt(0).toUpperCase() : 'G'}
              </div>
              <span style={{ fontSize: '0.86rem', color: '#E2E8F0', fontWeight: 500 }}>
                {user.name || 'Guest Analyst'}
              </span>
              <button
                onClick={onSignOut}
                style={{
                  fontSize: '0.76rem',
                  color: '#94A3B8',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  paddingLeft: '6px',
                  borderLeft: '1px solid rgba(255, 255, 255, 0.1)',
                }}
                className="hover:text-white transition-colors"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <>
              <button
                style={{
                  fontSize: '0.9rem',
                  fontWeight: 500,
                  color: '#94A3B8',
                  padding: '8px 14px',
                  transition: 'color 0.2s ease',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                }}
                onClick={() => onOpenAuth && onOpenAuth('login')}
              >
                Sign In
              </button>
              <button
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '8px 20px',
                  borderRadius: '9999px',
                  background: '#FFFFFF',
                  color: '#05060B',
                  fontSize: '0.88rem',
                  fontWeight: 600,
                  boxShadow: '0 4px 16px rgba(255, 255, 255, 0.12)',
                  border: 'none',
                  cursor: 'pointer',
                }}
                onClick={() => onOpenAuth && onOpenAuth('signup')}
              >
                <span>Get Started</span>
                <ArrowUpRight size={14} />
              </button>
            </>
          )}
        </div>

        {/* Mobile Hamburger Button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          style={{
            display: 'none',
            padding: '8px',
            color: '#FFFFFF',
          }}
          className="mobile-toggle"
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div style={{
          padding: '18px 0 24px',
          borderTop: '1px solid rgba(255, 255, 255, 0.08)',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
        }}>
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => {
                setActivePage(link.id);
                setMobileMenuOpen(false);
              }}
              style={{
                textAlign: 'left',
                fontSize: '1rem',
                padding: '10px 14px',
                borderRadius: '8px',
                color: activePage === link.id ? '#FFFFFF' : '#94A3B8',
                background: activePage === link.id ? 'rgba(255,255,255,0.06)' : 'transparent',
              }}
            >
              {link.label}
            </button>
          ))}
          <button
            onClick={() => {
              onOpenBenchmarks();
              setMobileMenuOpen(false);
            }}
            style={{
              textAlign: 'left',
              fontSize: '1rem',
              padding: '10px 14px',
              color: '#C4B5FD',
              background: 'none',
              border: 'none',
            }}
          >
            Performance Benchmarks
          </button>

          {user ? (
            <div style={{ padding: '10px 14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
              <span style={{ fontSize: '0.9rem', color: '#E2E8F0' }}>{user.name}</span>
              <button
                onClick={() => {
                  onSignOut();
                  setMobileMenuOpen(false);
                }}
                style={{ fontSize: '0.84rem', color: '#94A3B8', background: 'none', border: 'none' }}
              >
                Sign Out
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: '8px', padding: '10px 14px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
              <button
                onClick={() => {
                  onOpenAuth('login');
                  setMobileMenuOpen(false);
                }}
                style={{ flex: 1, padding: '10px', borderRadius: '8px', background: 'rgba(255,255,255,0.08)', color: '#FFF', border: 'none' }}
              >
                Sign In
              </button>
              <button
                onClick={() => {
                  onOpenAuth('signup');
                  setMobileMenuOpen(false);
                }}
                style={{ flex: 1, padding: '10px', borderRadius: '8px', background: '#FFF', color: '#000', fontWeight: 600, border: 'none' }}
              >
                Get Started
              </button>
            </div>
          )}
        </div>
      )}

      <style>{`
        @media (max-width: 768px) {
          .desktop-only { display: none !important; }
          .mobile-toggle { display: block !important; }
        }
      `}</style>
    </header>
  );
}
