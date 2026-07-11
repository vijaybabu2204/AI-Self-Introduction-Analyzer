import React, { useState } from 'react';

// Star Rating Helper Component
function StarRating({ score }) {
  const rating = score / 20; // convert 0-100 to 0-5
  const fullStars = Math.floor(rating);
  const halfStar = rating % 1 >= 0.5;
  const emptyStars = 5 - fullStars - (halfStar ? 1 : 0);

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: '#ffb703', fontSize: '1.25rem' }}>
      {'★'.repeat(fullStars)}
      {halfStar && '½'}
      {'☆'.repeat(emptyStars)}
      <span style={{ 
        fontSize: '0.9rem', 
        color: 'var(--text-secondary)', 
        marginLeft: '0.5rem', 
        fontWeight: '700',
        background: 'rgba(255, 183, 3, 0.1)',
        padding: '0.15rem 0.5rem',
        borderRadius: '6px',
        border: '1px solid rgba(255, 183, 3, 0.2)',
        textShadow: '0 0 10px rgba(255, 183, 3, 0.2)'
      }}>
        {rating.toFixed(1)} / 5.0 Rating
      </span>
    </div>
  );
}

// Circular Gauge Helper Component
function CircularGauge({ value, max = 100, label, subtitle, color = 'var(--accent-cyan)', displayVal }) {
  const radius = 32;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (Math.min(value, max) / max) * circumference;

  return (
    <div className="metric-card">
      <div className="metric-title">{label}</div>
      <div className="metric-dial-wrapper">
        <svg width="80" height="80" viewBox="0 0 80 80">
          {/* Track Circle */}
          <circle 
            cx="40" 
            cy="40" 
            r={radius} 
            fill="none" 
            stroke="rgba(255, 255, 255, 0.03)" 
            strokeWidth="5" 
          />
          {/* Progress Circle */}
          <circle 
            cx="40" 
            cy="40" 
            r={radius} 
            fill="none" 
            stroke={color} 
            strokeWidth="5" 
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            transform="rotate(-90 40 40)"
            style={{ 
              transition: 'stroke-dashoffset 1s cubic-bezier(0.16, 1, 0.3, 1)',
              filter: `drop-shadow(0 0 6px ${color})`
            }}
          />
        </svg>
        <div className="metric-dial-center" style={{ fontSize: '1.1rem', letterSpacing: '-0.5px' }}>
          {displayVal !== undefined ? displayVal : `${value}%`}
        </div>
      </div>
      <div className="metric-subtitle">{subtitle}</div>
    </div>
  );
}

function Dashboard({ report, onReset, onSaveReport, theme }) {
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  if (!report) {
    return (
      <div style={{ textAlign: 'center', padding: '5rem 2rem' }} className="page-enter">
        <div style={{ fontSize: '3rem', marginBottom: '1.5rem' }}>🛰️</div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>No telemetric analysis report found. Please record or upload a video sandbox asset.</p>
        <button className="btn-primary" onClick={onReset} style={{ marginTop: '2rem' }}>
          Connect Live Feed
        </button>
      </div>
    );
  }

  // WPM rating text & color
  const getWpmStatus = (wpm) => {
    if (wpm >= 130 && wpm <= 150) return { label: 'Optimal Pace', color: '#10b981' };
    if (wpm >= 110 && wpm < 130) return { label: 'Moderate Pace', color: 'var(--accent-cyan)' };
    if (wpm > 150 && wpm <= 170) return { label: 'Slightly Fast', color: 'var(--accent-cyan)' };
    return { label: 'Needs Adjustment', color: 'var(--accent-pink)' };
  };

  const wpmStatus = getWpmStatus(report.wpm);

  const handleDownloadPdf = () => {
    setDownloadingPdf(true);
    setTimeout(() => {
      setDownloadingPdf(false);
      onSaveReport(report);
      window.print();
    }, 1200);
  };

  const renderTranscriptWithHighlights = (text) => {
    if (!text) return '';
    const parts = text.split(/(\[.*?\])/g);
    return parts.map((part, i) => {
      if (part.startsWith('[') && part.endsWith(']')) {
        return (
          <span key={i} className="transcript-word-filler">
            {part}
          </span>
        );
      }
      return part;
    });
  };

  return (
    <div className="page-enter">
      <div className="dashboard-header">
        <div>
          <h1 style={{ 
            fontSize: '2.25rem', 
            fontWeight: '800', 
            margin: 0, 
            color: theme === 'aura' ? 'transparent' : 'var(--text-primary)', 
            background: theme === 'aura' ? 'var(--accent-gradient)' : 'none',
            WebkitBackgroundClip: theme === 'aura' ? 'text' : 'initial',
            WebkitTextFillColor: theme === 'aura' ? 'transparent' : 'initial',
            letterSpacing: '-0.5px',
            textShadow: theme === 'aura' ? '0 0 25px rgba(0, 245, 255, 0.15)' : 'none'
          }}>
            Analysis Report
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.25rem' }}>
            {theme === 'aura' ? 'Telemetry:' : 'Session File:'} <strong style={{ color: 'var(--text-secondary)' }}>{report.fileName}</strong> • Size: {report.fileSize} • Date: {report.date}
          </p>
          <div style={{ marginTop: '0.5rem' }}>
            <StarRating score={report.score} />
          </div>
        </div>
        
        <div className="dashboard-actions">
          <button className="btn-secondary" onClick={onReset}>
            Re-Analyze
          </button>
          <button className="btn-primary" onClick={handleDownloadPdf} disabled={downloadingPdf}>
            {downloadingPdf ? (
              <>
                <svg className="animate-spin" style={{ animation: 'rotateLoader 1s linear infinite', marginRight: '6px' }} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="12" y1="2" x2="12" y2="6" /><line x1="12" y1="18" x2="12" y2="22" />
                  <line x1="4.93" y1="4.93" x2="7.76" y2="7.76" /><line x1="16.24" y1="16.24" x2="19.07" y2="19.07" />
                  <line x1="2" y1="12" x2="6" y2="12" /><line x1="18" y1="12" x2="22" y2="12" />
                  <line x1="4.93" y1="19.07" x2="7.76" y2="16.24" /><line x1="16.24" y1="7.76" x2="19.07" y2="4.93" />
                </svg>
                Compiling...
              </>
            ) : (
              <>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
                Download PDF
              </>
            )}
          </button>
        </div>
      </div>

      {/* 8 Cyber-Gauges Grid */}
      <div className="metrics-overview" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
        {/* Metric 1: Overall Score */}
        <CircularGauge 
          value={report.score} 
          label="Overall Rating" 
          subtitle={`${(report.score / 20).toFixed(1)} / 5.0 aggregate`} 
          color="var(--accent-pink)" 
          displayVal={`${(report.score / 20).toFixed(1)}/5`}
        />

        {/* Metric 2: Confidence */}
        <CircularGauge 
          value={report.confidence} 
          label="Confidence" 
          subtitle="Verbal & postural power" 
          color="var(--accent-cyan)" 
        />

        {/* Metric 3: Eye Contact */}
        <CircularGauge 
          value={report.eyeContact} 
          label="Eye Contact" 
          subtitle={report.eyeContact >= 85 ? 'Highly Engaged' : 'Moderate Focus'} 
          color="var(--accent-purple)" 
        />

        {/* Metric 4: Voice */}
        <CircularGauge 
          value={report.voice} 
          label="Voice" 
          subtitle="Stability & pitch index" 
          color="#10b981" 
        />

        {/* Metric 5: Grammar */}
        <CircularGauge 
          value={report.grammar} 
          label="Grammar" 
          subtitle="Syntactic accuracy" 
          color="#3b82f6" 
        />

        {/* Metric 6: Dominant Emotion */}
        <div className="metric-card" style={{ justifyContent: 'center' }}>
          <div className="metric-title">Dominant Mood</div>
          <div style={{
            fontSize: '1.25rem', 
            fontWeight: '800', 
            margin: '1.25rem 0', 
            color: 'var(--accent-pink)', 
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
            textShadow: theme === 'aura' ? '0 0 15px rgba(0, 245, 255, 0.45)' : 'none'
          }}>
            {report.emotion}
          </div>
          <div className="metric-subtitle">Vocal & facial profile</div>
        </div>

        {/* Metric 7: Speaking Speed */}
        <CircularGauge 
          value={report.wpm} 
          max={200}
          label="Speaking Speed" 
          subtitle={wpmStatus.label} 
          color="#f59e0b" 
          displayVal={`${report.wpm} WPM`}
        />

        {/* Metric 8: Filler Words */}
        <CircularGauge 
          value={report.fillerCount} 
          max={10}
          label="Filler Words" 
          subtitle={report.fillerCount <= 2 ? 'Clean Delivery' : 'High Frequency'} 
          color="#ef4444" 
          displayVal={report.fillerCount}
        />
      </div>

      {/* Main Grid Content */}
      <div className="dashboard-grid">
        {/* Left column: AI Suggestions and transcript */}
        <div className="main-report">
          <div className="glass-card feedback-section">
            <h3 style={{ color: 'var(--text-primary)', fontSize: '1.2rem', fontWeight: '700' }}>
              {theme === 'aura' ? '🛰️ AI Diagnostics & Coaching Suggestions (Groq AI)' : '🤖 AI Diagnostics & Coaching Suggestions (Groq AI)'}
            </h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem', marginTop: '0.5rem' }}>
              {report.suggestions && report.suggestions.map((suggestion, index) => (
                <div key={index} className="ai-notes" style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                  <span style={{ 
                    fontSize: '1.2rem', 
                    lineHeight: '1', 
                    color: 'var(--accent-pink)',
                    textShadow: theme === 'aura' ? '0 0 8px var(--accent-cyan)' : 'none'
                  }}>
                    {theme === 'aura' ? '🧬' : '✔'}
                  </span>
                  <div>{suggestion}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h3 style={{ color: 'var(--text-primary)', fontSize: '1.2rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              📝 Transcript & Filler Highlights
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '-0.5rem' }}>
              Brackets specify detected fillers (e.g. `[um]`, `[like]`).
            </p>
            <div className="transcript-container">
              {renderTranscriptWithHighlights(report.transcript)}
            </div>
          </div>
        </div>

        {/* Right column: Emotions chart and Video details */}
        <div className="sidebar-panel">
          <div className="glass-card" style={{ padding: '1.75rem' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: '700', marginBottom: '1.5rem', color: 'var(--text-primary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              {theme === 'aura' ? '🎭 Mood Telemetry' : '📊 Emotion Profile'}
            </h3>
            <div className="emotion-chart-container">
              {report.emotions && report.emotions.map((emotion, idx) => {
                const colors = ['var(--accent-pink)', 'var(--accent-cyan)', 'var(--accent-purple)', '#ffb703'];
                return (
                  <div key={emotion.name} className="emotion-bar-wrapper">
                    <div className="emotion-label-row">
                      <span style={{ color: 'var(--text-primary)', fontWeight: '600' }}>{emotion.name}</span>
                      <span style={{ color: 'var(--text-secondary)' }}>{emotion.value}%</span>
                    </div>
                    <div className="emotion-bar-track">
                      <div 
                        className="emotion-bar-fill" 
                        style={{ 
                          width: `${emotion.value}%`, 
                          backgroundColor: colors[idx % colors.length],
                          boxShadow: `0 0 10px ${colors[idx % colors.length]}` 
                        }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h4 style={{ color: 'var(--text-primary)', margin: 0, fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Capture Metadata
            </h4>
            <div className="video-preview-stub">
              <div className="video-overlay-play">▶</div>
              <span style={{ fontSize: '0.75rem', marginTop: '0.75rem', color: 'var(--text-muted)' }}>
                {report.fileName}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
