import React, { useState } from 'react';
import { Cpu, ShieldCheck, Zap, ArrowUpRight } from 'lucide-react';

export function Footer({ onOpenBenchmarks }) {
  const [hoveredItem, setHoveredItem] = useState(null);
  const [hoveredLink, setHoveredLink] = useState(null);

  const linkStyle = (id) => ({
    fontSize: '0.86rem',
    color: hoveredItem === id ? '#fff' : '#94A3B8',
    cursor: 'pointer',
    transition: 'color 0.2s',
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
  });

  const bottomLinkStyle = (id) => ({
    color: hoveredLink === id ? '#fff' : '#64748B',
    transition: 'color 0.2s',
    cursor: 'pointer',
    textDecoration: 'none',
  });

  return (
    <footer style={{
      width: '100%',
      backgroundColor: '#040509',
      borderTop: '1px solid rgba(255, 255, 255, 0.08)',
      padding: '56px 28px 36px',
      marginTop: 'auto',
    }}>
      <div style={{
        maxWidth: '1280px',
        margin: '0 auto',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '40px',
        marginBottom: '48px',
      }}>
        {/* Column 1: Brand */}
        <div style={{ maxWidth: '340px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
            <div style={{
              width: '30px', height: '30px', borderRadius: '9px',
              background: 'linear-gradient(135deg, #8B5CF6, #6D28D9)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 0 16px rgba(139, 92, 246, 0.35)',
            }}>
              <Cpu size={16} color="#FFFFFF" />
            </div>
            <span style={{ fontSize: '1.2rem', fontWeight: 700, color: '#FFFFFF', letterSpacing: '-0.02em' }}>
              Patent <span style={{ color: '#A78BFA' }}>Trace</span>
            </span>
          </div>
          <p style={{ fontSize: '0.88rem', color: '#94A3B8', lineHeight: 1.6, marginBottom: '16px' }}>
            Next-generation patent intelligence and prior art clearance for enterprise IP counsel, R&D engineering teams, and deep-tech founders.
          </p>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '8px',
            padding: '4px 12px', borderRadius: '9999px',
            background: 'rgba(52, 211, 153, 0.08)',
            border: '1px solid rgba(52, 211, 153, 0.25)',
            fontSize: '0.78rem', color: '#34D399', fontWeight: 500,
          }}>
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#34D399', boxShadow: '0 0 8px #34D399' }} />
            <span>All Systems Operational</span>
          </div>
        </div>

        {/* Column 2: Product */}
        <div>
          <h4 style={{ fontSize: '0.85rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#CBD5E1', marginBottom: '16px' }}>
            Product
          </h4>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {['Boolean Search Engine', 'TF-IDF Vector Relevance Ranking', 'High-Throughput Inverted Index', 'Verbatim Claim Extraction', 'Prior Art Clearance Tool'].map((item, i) => (
              <li key={i}
                onMouseEnter={() => setHoveredItem(`p-${i}`)}
                onMouseLeave={() => setHoveredItem(null)}
                style={linkStyle(`p-${i}`)}
              >{item}</li>
            ))}
          </ul>
        </div>

        {/* Column 3: Platform */}
        <div>
          <h4 style={{ fontSize: '0.85rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#CBD5E1', marginBottom: '16px' }}>
            Platform
          </h4>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {['Global Patent Repository', 'Multi-Process Architecture', 'Atomic Disk Persistence', 'Enterprise REST APIs'].map((item, i) => (
              <li key={i}
                onMouseEnter={() => setHoveredItem(`pl-${i}`)}
                onMouseLeave={() => setHoveredItem(null)}
                style={linkStyle(`pl-${i}`)}
              >{item}</li>
            ))}
            <li
              onClick={onOpenBenchmarks}
              onMouseEnter={() => setHoveredItem('bench')}
              onMouseLeave={() => setHoveredItem(null)}
              style={{
                ...linkStyle('bench'),
                color: hoveredItem === 'bench' ? '#c4b5fd' : '#a78bfa',
                fontWeight: 500,
              }}
            >
              <span>Performance Benchmarks</span>
              <ArrowUpRight size={12} />
            </li>
          </ul>
        </div>

        {/* Column 4: Enterprise */}
        <div>
          <h4 style={{ fontSize: '0.85rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#CBD5E1', marginBottom: '16px' }}>
            Enterprise
          </h4>
          <p style={{ fontSize: '0.85rem', color: '#94A3B8', lineHeight: 1.6, marginBottom: '16px' }}>
            Dedicated patent search infrastructure offering sub-millisecond retrieval with guaranteed data isolation.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.86rem', color: '#94A3B8' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ShieldCheck size={14} color="#a78bfa" />
              <span>SOC2 Type II Compliant</span>
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Zap size={14} color="#a78bfa" />
              <span>99.99% Uptime SLA</span>
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div style={{
        maxWidth: '1280px', margin: '0 auto',
        paddingTop: '24px',
        borderTop: '1px solid rgba(255,255,255,0.06)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        flexWrap: 'wrap', gap: '12px',
        fontSize: '0.82rem', color: '#64748B',
      }}>
        <span>© {new Date().getFullYear()} Patent Trace Inc. All rights reserved.</span>
        <div style={{ display: 'flex', gap: '20px' }}>
          {['Privacy Policy', 'Terms of Service', 'Security', 'System Status'].map((link) => (
            <a
              key={link}
              href="#"
              onMouseEnter={() => setHoveredLink(link)}
              onMouseLeave={() => setHoveredLink(null)}
              style={bottomLinkStyle(link)}
            >{link}</a>
          ))}
        </div>
      </div>
    </footer>
  );
}
