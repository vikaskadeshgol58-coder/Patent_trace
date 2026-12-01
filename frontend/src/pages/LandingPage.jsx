import React, { useState, useEffect, useRef } from 'react';
import { SearchBar } from '../components/search/SearchBar';
import { 
  Binary, 
  Sparkles, 
  Database, 
  Zap, 
  Cpu, 
  CheckCircle2, 
  ArrowRight, 
  Layers, 
  Terminal, 
  FileCheck,
  Activity
} from 'lucide-react';

const VIDEO_SRC = "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260912_104036_bd6924f6-3c8e-417e-8465-6d03c8c2e9e6.mp4";
const POSTER_SRC = "https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/82e7eb75-c65f-490a-99b5-f3d1cad54200.webp";

const EXAMPLE_QUERIES = [
  { label: 'Solid-State Battery', query: 'solid-state battery lithium', mode: 'tfidf' },
  { label: 'Solar & Cells', query: 'solar AND cell', mode: 'boolean' },
  { label: 'Autonomous Lidar', query: 'autonomous vehicle lidar', mode: 'tfidf' },
  { label: 'Quantum Computing', query: 'quantum computing qubit', mode: 'tfidf' },
  { label: 'Semiconductor Switch', query: 'gallium nitride power semiconductor', mode: 'tfidf' },
  { label: 'Solar OR Wind', query: 'solar OR wind', mode: 'boolean' },
];

export function LandingPage({ onTriggerSearch, onOpenBenchmarks }) {
  const [heroQuery, setHeroQuery] = useState('');
  const [heroMode, setHeroMode] = useState('tfidf');

  const videoRefA = useRef(null);
  const videoRefB = useRef(null);

  // Seamless 10.04s cross-fade video background loop
  useEffect(() => {
    const A = videoRefA.current;
    const B = videoRefB.current;
    if (!A || !B) return;

    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      A.removeAttribute('autoplay');
      A.pause();
      B.pause();
      try { A.currentTime = 0; } catch (e) {}
      return;
    }

    const FADE = 0.9;
    let cur = A;
    let nxt = B;
    let swapping = false;

    const playVideo = (v) => {
      const p = v.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {});
      }
    };

    playVideo(A);

    const tick = () => {
      if (swapping || !cur.duration) return;
      if (cur.duration - cur.currentTime > FADE) return;

      swapping = true;
      const out = cur;
      nxt.currentTime = 0;
      playVideo(nxt);
      nxt.classList.add('is-active');
      out.classList.remove('is-active');

      const tmp = cur;
      cur = nxt;
      nxt = tmp;

      setTimeout(() => {
        out.pause();
        try { out.currentTime = 0; } catch (e) {}
        swapping = false;
      }, Math.round(FADE * 1000 + 100));
    };

    A.addEventListener('timeupdate', tick);
    B.addEventListener('timeupdate', tick);

    return () => {
      A.removeEventListener('timeupdate', tick);
      B.removeEventListener('timeupdate', tick);
    };
  }, []);

  const handleHeroSearch = (customQuery, customMode) => {
    const q = customQuery !== undefined ? customQuery : heroQuery;
    const m = customMode !== undefined ? customMode : heroMode;
    onTriggerSearch(q, m);
  };


  return (
    <div style={{ width: '100%' }}>
      {/* =========================================================================
          HERO SECTION (High Impact, Premium Dark Theme)
          ========================================================================= */}
      <section style={{
        position: 'relative',
        minHeight: '85vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: '80px 24px 60px',
        overflow: 'hidden',
        background: '#000',
      }}>
        {/* Continuous Looping Video Background with Seamless Cross-fade */}
        <div className="bg-video-container" role="img" aria-label="Rotating violet dot-matrix globe">
          <video
            ref={videoRefA}
            className="bg-video-layer is-active"
            id="bgVideoA"
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            disablePictureInPicture
            aria-hidden="true"
            poster={POSTER_SRC}
          >
            <source src={VIDEO_SRC} type="video/mp4" />
          </video>
          <video
            ref={videoRefB}
            className="bg-video-layer"
            id="bgVideoB"
            muted
            loop
            playsInline
            preload="auto"
            disablePictureInPicture
            aria-hidden="true"
            poster={POSTER_SRC}
          >
            <source src={VIDEO_SRC} type="video/mp4" />
          </video>
        </div>

        {/* Ambient Dark Overlay for High Legibility */}
        <div style={{
          position: 'absolute',
          inset: 0,
          zIndex: 1,
          pointerEvents: 'none',
          background: 'radial-gradient(ellipse 90% 70% at 50% 50%, rgba(6, 7, 13, 0.45) 0%, rgba(4, 5, 9, 0.85) 100%)',
        }} />

        <div style={{ position: 'relative', zIndex: 1, maxWidth: '860px', margin: '0 auto' }}>
          {/* Tagline Badge */}
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '6px 16px',
            borderRadius: '9999px',
            background: 'rgba(139, 92, 246, 0.1)',
            border: '1px solid rgba(139, 92, 246, 0.28)',
            color: '#C4B5FD',
            fontSize: '0.82rem',
            fontWeight: 600,
            letterSpacing: '0.04em',
            marginBottom: '28px',
            textTransform: 'uppercase',
          }}>
            <Sparkles size={14} />
            <span>Next-Gen Patent Intelligence Platform</span>
          </div>

          {/* Main Heading */}
          <h1 style={{
            fontSize: 'clamp(2.6rem, 6.2vw, 4.4rem)',
            fontWeight: 800,
            lineHeight: 1.08,
            letterSpacing: '-0.035em',
            color: '#FFFFFF',
            marginBottom: '22px',
          }}>
            Discover Patents. <br />
            <span style={{
              background: 'linear-gradient(135deg, #FFFFFF 30%, #A78BFA 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}>
              Explore Innovation. Search Smarter.
            </span>
          </h1>

          {/* Supporting Description */}
          <p style={{
            fontSize: 'clamp(1.05rem, 1.8vw, 1.22rem)',
            lineHeight: 1.62,
            color: '#94A3B8',
            maxWidth: '680px',
            margin: '0 auto 36px',
            fontWeight: 400,
          }}>
            Patent Trace is an ultra-fast patent intelligence and prior art discovery platform combining Boolean set retrieval, TF-IDF statistical relevance ranking, and high-throughput inverted indexing across isolated worker processes.
          </p>

          {/* Interactive Search Bar in Hero */}
          <SearchBar
            query={heroQuery}
            setQuery={setHeroQuery}
            searchMode={heroMode}
            setSearchMode={setHeroMode}
            onSearch={() => handleHeroSearch()}
            loading={false}
          />

          {/* Clickable Example Queries */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexWrap: 'wrap',
            gap: '8px',
            marginTop: '22px',
          }}>
            <span style={{ fontSize: '0.82rem', color: '#64748B', marginRight: '4px' }}>Try examples:</span>
            {EXAMPLE_QUERIES.map((ex, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setHeroQuery(ex.query);
                  setHeroMode(ex.mode);
                  handleHeroSearch(ex.query, ex.mode);
                }}
                style={{
                  fontSize: '0.8rem',
                  padding: '5px 12px',
                  borderRadius: '9999px',
                  background: 'rgba(255, 255, 255, 0.04)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  color: '#CBD5E1',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(139, 92, 246, 0.15)';
                  e.currentTarget.style.borderColor = 'rgba(139, 92, 246, 0.35)';
                  e.currentTarget.style.color = '#FFFFFF';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.04)';
                  e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
                  e.currentTarget.style.color = '#CBD5E1';
                }}
              >
                {ex.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================================
          PLATFORM CAPABILITIES (Enterprise Features)
          ========================================================================= */}
      <section style={{
        maxWidth: '1280px',
        margin: '0 auto',
        padding: '80px 28px',
      }}>
        <div style={{ textAlign: 'center', marginBottom: '56px' }}>
          <h2 style={{ fontSize: '2.1rem', fontWeight: 700, color: '#FFFFFF', letterSpacing: '-0.025em', marginBottom: '14px' }}>
            Engineered for Mission-Critical Patent Intelligence
          </h2>
          <p style={{ fontSize: '1.02rem', color: '#94A3B8', maxWidth: '640px', margin: '0 auto' }}>
            High-throughput information retrieval designed for prior art clearance, landscape analysis, and IP due diligence.
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '24px',
        }}>
          {/* Card 1: Boolean Search */}
          <div className="glass-panel" style={{ padding: '32px' }}>
            <div style={{
              width: '44px',
              height: '44px',
              borderRadius: '12px',
              background: 'rgba(56, 189, 248, 0.12)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '20px',
            }}>
              <Binary size={22} color="#38BDF8" />
            </div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 600, color: '#FFFFFF', marginBottom: '10px' }}>
              Exact Boolean Query Engine
            </h3>
            <p style={{ fontSize: '0.9rem', color: '#94A3B8', lineHeight: 1.6 }}>
              Execute complex queries using AND (Intersection), OR (Union), and NOT (Difference) operators over posting lists with strict parenthetical precedence and zero false positives.
            </p>
          </div>

          {/* Card 2: TF-IDF Ranking */}
          <div className="glass-panel" style={{ padding: '32px' }}>
            <div style={{
              width: '44px',
              height: '44px',
              borderRadius: '12px',
              background: 'rgba(139, 92, 246, 0.12)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '20px',
            }}>
              <Sparkles size={22} color="#8B5CF6" />
            </div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 600, color: '#FFFFFF', marginBottom: '10px' }}>
              Vector Space Relevance Ranking
            </h3>
            <p style={{ fontSize: '0.9rem', color: '#94A3B8', lineHeight: 1.6 }}>
              Surface the most critical prior-art disclosures first using real-time Term Frequency and smoothed Inverse Document Frequency vector scoring across full patent claims.
            </p>
          </div>

          {/* Card 3: Inverted Index */}
          <div className="glass-panel" style={{ padding: '32px' }}>
            <div style={{
              width: '44px',
              height: '44px',
              borderRadius: '12px',
              background: 'rgba(52, 211, 153, 0.12)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '20px',
            }}>
              <Zap size={22} color="#34D399" />
            </div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 600, color: '#FFFFFF', marginBottom: '10px' }}>
              High-Throughput Inverted Index
            </h3>
            <p style={{ fontSize: '0.9rem', color: '#94A3B8', lineHeight: 1.6 }}>
              Sub-millisecond term dictionary lookup O(1) coupled with sorted posting lists, outperforming traditional database scans by orders of magnitude.
            </p>
          </div>

          {/* Card 4: Secure Storage */}
          <div className="glass-panel" style={{ padding: '32px' }}>
            <div style={{
              width: '44px',
              height: '44px',
              borderRadius: '12px',
              background: 'rgba(245, 158, 11, 0.12)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '20px',
            }}>
              <Database size={22} color="#F59E0B" />
            </div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 600, color: '#FFFFFF', marginBottom: '10px' }}>
              Secure Document Repository
            </h3>
            <p style={{ fontSize: '0.9rem', color: '#94A3B8', lineHeight: 1.6 }}>
              Industrial patent document storage with schema validation, duplicate detection, and metadata indexing for assignees, filing dates, and original claim trees.
            </p>
          </div>

          {/* Card 5: Multi-Worker Architecture */}
          <div className="glass-panel" style={{ padding: '32px' }}>
            <div style={{
              width: '44px',
              height: '44px',
              borderRadius: '12px',
              background: 'rgba(236, 72, 153, 0.12)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '20px',
            }}>
              <Activity size={22} color="#EC4899" />
            </div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 600, color: '#FFFFFF', marginBottom: '10px' }}>
              Resilient Multi-Worker Architecture
            </h3>
            <p style={{ fontSize: '0.9rem', color: '#94A3B8', lineHeight: 1.6 }}>
              Isolated Indexer and Query Handler worker processes coordinating asynchronously via IPC message queues with automated crash checkpointing and zero downtime.
            </p>
          </div>

          {/* Card 6: Verbatim Snippet Extraction */}
          <div className="glass-panel" style={{ padding: '32px' }}>
            <div style={{
              width: '44px',
              height: '44px',
              borderRadius: '12px',
              background: 'rgba(167, 139, 250, 0.12)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '20px',
            }}>
              <FileCheck size={22} color="#A78BFA" />
            </div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 600, color: '#FFFFFF', marginBottom: '10px' }}>
              Verbatim Snippet Extraction
            </h3>
            <p style={{ fontSize: '0.9rem', color: '#94A3B8', lineHeight: 1.6 }}>
              Zero AI hallucinations or model drift. Extracts genuine matched patent claims and descriptions with dynamic query-term highlighting.
            </p>
          </div>
        </div>
      </section>

      {/* =========================================================================
          PIPELINE WORKFLOW (Enterprise Architecture Flow)
          ========================================================================= */}
      <section style={{
        maxWidth: '1280px',
        margin: '0 auto',
        padding: '40px 28px 100px',
      }}>
        <div style={{ textAlign: 'center', marginBottom: '48px' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: 700, color: '#FFFFFF', letterSpacing: '-0.02em', marginBottom: '12px' }}>
            Enterprise Ingestion & Retrieval Pipeline
          </h2>
          <p style={{ fontSize: '1rem', color: '#94A3B8' }}>
            How patent disclosures flow from raw filings to ranked intelligence in sub-milliseconds.
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '16px',
        }}>
          {[
            { step: '01', title: 'Data Ingestion', desc: 'Validates & registers structured patent documents into the persistent storage engine.' },
            { step: '02', title: 'Inverted Indexing', desc: 'Tokenizes claims and builds high-speed term-to-posting-list dictionary hash maps.' },
            { step: '03', title: 'Process Coordination', desc: 'Coordinates worker processes with atomic disk checkpoints and zero downtime.' },
            { step: '04', title: 'Query Processing', desc: 'Evaluates Boolean set logic or computes vector space relevance weights.' },
            { step: '05', title: 'Instant Delivery', desc: 'Delivers ranked search hits with highlighted verbatim snippets in milliseconds.' },
          ].map((item, idx) => (
            <div
              key={idx}
              style={{
                background: 'rgba(18, 20, 32, 0.55)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '16px',
                padding: '24px 20px',
                position: 'relative',
              }}
            >
              <span style={{
                fontSize: '1.4rem',
                fontWeight: 800,
                color: '#8B5CF6',
                opacity: 0.6,
                display: 'block',
                marginBottom: '10px',
              }}>
                {item.step}
              </span>
              <h4 style={{ fontSize: '1rem', fontWeight: 600, color: '#FFFFFF', marginBottom: '8px' }}>
                {item.title}
              </h4>
              <p style={{ fontSize: '0.84rem', color: '#94A3B8', lineHeight: 1.5 }}>
                {item.desc}
              </p>
            </div>
          ))}
        </div>

        {/* CTA Banner */}
        <div style={{
          marginTop: '60px',
          background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.15), rgba(59, 130, 246, 0.08))',
          border: '1px solid rgba(139, 92, 246, 0.3)',
          borderRadius: '20px',
          padding: '40px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '24px',
        }}>
          <div>
            <h3 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#FFFFFF', marginBottom: '8px' }}>
              Ready to explore the patent index?
            </h3>
            <p style={{ fontSize: '0.95rem', color: '#CBD5E1' }}>
              Search across clean tech, semiconductors, quantum hardware, and biotech patents.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
            <button
              onClick={() => handleHeroSearch('solid-state battery lithium', 'tfidf')}
              style={{
                padding: '12px 28px',
                borderRadius: '9999px',
                background: '#FFFFFF',
                color: '#05060B',
                fontSize: '0.94rem',
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                boxShadow: '0 4px 20px rgba(255, 255, 255, 0.15)',
              }}
            >
              <span>Explore Patent Corpus</span>
              <ArrowRight size={16} />
            </button>

            <button
              onClick={onOpenBenchmarks}
              style={{
                padding: '12px 24px',
                borderRadius: '9999px',
                background: 'rgba(255, 255, 255, 0.06)',
                border: '1px solid rgba(255, 255, 255, 0.18)',
                color: '#FFFFFF',
                fontSize: '0.94rem',
                fontWeight: 500,
              }}
            >
              <span>System Benchmarks</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
