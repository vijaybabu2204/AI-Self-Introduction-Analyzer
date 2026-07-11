import React from 'react';

function Home({ onNavigate }) {
  return (
    <div className="home-hero page-enter" style={{ position: 'relative' }}>
      {/* Sleek Morphing Speaker Graphic visual */}
      <div style={{
        position: 'relative',
        width: '160px',
        height: '160px',
        margin: '1.5rem auto 2rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'all 0.3s ease'
      }}>
        {/* Ring 1 */}
        <div style={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          borderRadius: '50%',
          border: 'var(--ring-border-1)',
          animation: 'var(--ring-animation-1)',
          opacity: 0.6
        }}></div>

        {/* Ring 2 */}
        <div style={{
          position: 'absolute',
          width: '85%',
          height: '85%',
          borderRadius: '50%',
          border: 'var(--ring-border-2)',
          animation: 'var(--ring-animation-2)',
          opacity: 0.5
        }}></div>

        {/* Central Core */}
        <div style={{
          position: 'absolute',
          width: '55%',
          height: '55%',
          borderRadius: '50%',
          background: 'var(--core-bg)',
          animation: 'var(--core-animation)',
          boxShadow: 'var(--core-shadow)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '1.8rem',
          color: '#000',
          transition: 'all 0.3s ease'
        }}>
          🤖
        </div>
      </div>

      <div style={{
        textTransform: 'uppercase',
        letterSpacing: '3px',
        fontSize: '0.75rem',
        color: 'var(--accent-cyan)',
        fontWeight: '700',
        marginBottom: '0.5rem',
        textShadow: '0 0 10px rgba(0, 245, 255, 0.5)'
      }}>
        [ NEXT-GEN INTERVIEW INTELLIGENCE SYSTEM ]
      </div>

      <h1>AI Self-Introduction Analyzer</h1>
      
      <p style={{ fontSize: '1.15rem', color: 'var(--text-secondary)', fontWeight: '400', marginBottom: '2rem' }}>
        Step into the sandbox. Record or upload your elevator pitch to access advanced real-time speech analytics, facial tracking, and deep Groq AI diagnostics.
      </p>

      <button className="btn-primary" onClick={() => onNavigate('upload')} style={{ padding: '0.9rem 2.2rem', fontSize: '0.95rem' }}>
        <span>⚡</span>
        Enter Interview Simulator
      </button>

      {/* Telemetry Feature Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
        gap: '2rem',
        width: '100%',
        marginTop: '4rem'
      }}>
        <div className="glass-card feature-card" style={{ padding: '2rem', textAlign: 'left' }}>
          <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>👁️</div>
          <h3 style={{ marginBottom: '0.75rem', color: 'var(--text-primary)', fontFamily: 'var(--heading)', textTransform: 'uppercase', fontSize: '1.1rem', letterSpacing: '0.5px' }}>
            Gaze Lock Analytics
          </h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
            Evaluates camera eye-gaze coordination and tracking consistency during your delivery.
          </p>
        </div>

        <div className="glass-card feature-card" style={{ padding: '2rem', textAlign: 'left' }}>
          <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>🎙️</div>
          <h3 style={{ marginBottom: '0.75rem', color: 'var(--text-primary)', fontFamily: 'var(--heading)', textTransform: 'uppercase', fontSize: '1.1rem', letterSpacing: '0.5px' }}>
            Voice Modulation
          </h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
            Measures speaking speed (WPM), pitch levels, and volume consistency to highlight flow.
          </p>
        </div>

        <div className="glass-card feature-card" style={{ padding: '2rem', textAlign: 'left' }}>
          <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>🎭</div>
          <h3 style={{ marginBottom: '0.75rem', color: 'var(--text-primary)', fontFamily: 'var(--heading)', textTransform: 'uppercase', fontSize: '1.1rem', letterSpacing: '0.5px' }}>
            Tone & Mood Tracking
          </h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
            Extracts dominant expressions and facial alignment indicators to index professional presence.
          </p>
        </div>

        <div className="glass-card feature-card" style={{ padding: '2rem', textAlign: 'left' }}>
          <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>🤖</div>
          <h3 style={{ marginBottom: '0.75rem', color: 'var(--text-primary)', fontFamily: 'var(--heading)', textTransform: 'uppercase', fontSize: '1.1rem', letterSpacing: '0.5px' }}>
            Groq AI Coaching
          </h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
            Analyzes speech transcripts and speaking metrics to outline detailed improvement suggestions.
          </p>
        </div>
      </div>
    </div>
  );
}

export default Home;
