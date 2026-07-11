import React from 'react';

function History({ historyList, onViewReport }) {
  return (
    <div className="page-enter">
      <div className="history-title">
        <h1 style={{ fontSize: '2.25rem', fontWeight: '800', margin: 0, fontFamily: 'var(--heading)', textTransform: 'uppercase', letterSpacing: '0.5px', background: 'var(--accent-gradient)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          Telemetry Logs
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginTop: '0.25rem' }}>
          Browse past simulated runs and diagnostic reports stored in sandbox memory.
        </p>
      </div>

      <div style={{ marginTop: '2.5rem' }}>
        {historyList.length === 0 ? (
          <div className="glass-card" style={{ padding: '4rem 2rem', textAlign: 'center' }}>
            <div style={{ fontSize: '3rem', marginBottom: '1.5rem', textShadow: '0 0 10px var(--accent-cyan)' }}>📁</div>
            <h3 style={{ color: '#fff', marginBottom: '0.5rem', fontFamily: 'var(--heading)', textTransform: 'uppercase' }}>No logs cataloged</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              Your analyzed video records will appear here. Return to the Simulator feed to initiate.
            </p>
          </div>
        ) : (
          <div className="history-list">
            {historyList.map((item, idx) => (
              <div key={idx} className="history-item">
                {/* Cyber-badge scanner lines */}
                <div style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '4px',
                  height: '100%',
                  background: 'var(--accent-gradient)',
                  borderRadius: '16px 0 0 16px'
                }}></div>
                
                <div className="history-details" style={{ paddingLeft: '0.5rem' }}>
                  <div className="history-filename" style={{ fontFamily: 'var(--heading)', textTransform: 'uppercase', fontSize: '1.15rem', color: '#fff', letterSpacing: '0.5px' }}>
                    {item.fileName}
                  </div>
                  <div className="history-meta">
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>📅 {item.date}</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>💾 {item.fileSize}</span>
                  </div>
                  
                  <div className="history-stats-row">
                    <span className="history-stat-badge">
                      🏆 RATING: <strong>{(item.score / 20).toFixed(1)}/5</strong>
                    </span>
                    <span className="history-stat-badge">
                      👁️ GAZE LOCK: <strong>{item.eyeContact}%</strong>
                    </span>
                    <span className="history-stat-badge">
                      ⏱️ PACE: <strong>{item.wpm} WPM</strong>
                    </span>
                    <span className="history-stat-badge">
                      🎙️ FILLERS: <strong>{item.fillerCount}</strong>
                    </span>
                  </div>
                </div>
                
                <div style={{ zIndex: 5 }}>
                  <button className="btn-primary" onClick={() => onViewReport(item)} style={{ padding: '0.6rem 1.4rem', fontSize: '0.8rem' }}>
                    Load Report
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default History;
