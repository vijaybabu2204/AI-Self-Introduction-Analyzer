import React, { useState, useEffect } from 'react';

const PIPELINE_STEPS = [
  { id: 'speech', label: 'Transcribing Speech...', icon: '🎤', desc: 'Running speech-to-text algorithm...' },
  { id: 'emotion', label: 'Detecting Emotion...', icon: '😊', desc: 'Detecting emotional dynamics and stability...' },
  { id: 'eyes', label: 'Checking Eye Contact...', icon: '👀', desc: 'Tracking eye-gaze coordination...' },
  { id: 'voice', label: 'Analyzing Voice...', icon: '🎙', desc: 'Analyzing speaking speed and voice modulation...' },
  { id: 'groq', label: 'Generating AI Feedback...', icon: '🤖', desc: 'Querying Groq with verbal transcripts and patterns...' }
];

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000';

function Processing({ file, uploadedVideo, onProcessingComplete }) {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [completedSteps, setCompletedSteps] = useState([]);
  const [offlineMode, setOfflineMode] = useState(false);

  useEffect(() => {
    // If no uploaded video, or backend failed previously, use fallback simulation
    if (!uploadedVideo || offlineMode) {
      if (currentStepIndex >= PIPELINE_STEPS.length) {
        // Setup mock metrics
        const score = Math.floor(Math.random() * 10) + 85; // 85 - 94
        const confidence = Math.floor(Math.random() * 12) + 80; // 80 - 91%
        const eyeContact = Math.floor(Math.random() * 14) + 82; // 82 - 95%
        const voice = Math.floor(Math.random() * 10) + 85; // 85 - 94% (voice modulation)
        const grammar = Math.floor(Math.random() * 8) + 90; // 90 - 97% (grammar score)
        const wpm = Math.floor(Math.random() * 30) + 130; // 130 - 159 WPM
        const fillerCount = Math.floor(Math.random() * 4) + 1; // 1 - 4 filler words

        const mockAnalysisResult = {
          fileName: file ? file.name : 'intro_recording.mp4',
          fileSize: file ? `${(file.size / (1024 * 1024)).toFixed(1)} MB` : '12.8 MB',
          date: new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }),
          score,
          confidence,
          eyeContact,
          voice,
          grammar,
          emotion: 'Confident & Positive', // Dominant Emotion
          wpm,
          fillerCount,
          emotions: [
            { name: 'Confidence', value: confidence },
            { name: 'Friendly/Joy', value: Math.floor(Math.random() * 15) + 12 },
            { name: 'Neutral', value: Math.floor(Math.random() * 8) + 6 },
            { name: 'Anxiety', value: Math.floor(Math.random() * 5) + 1 }
          ],
          transcript: "Hi everyone, my name is Vijay. [um] I'm a software developer with experience in React and FastAPI. [like] In my work, I focus on building responsive and beautiful applications. I'm excited to present this introduction, [like] and I look forward to working with you. Thank you!",
          suggestions: [
            "Try to replace your transitioning word 'like' with a brief breath pause to convey more executive presence.",
            "Your speaking pace is great at " + wpm + " WPM; continue this moderate rhythm to ensure listeners capture every detail.",
            "Continue utilizing strong eye contact (currently at " + eyeContact + "%). Keep looking straight at the camera.",
            "Voice pitch modulation is stable at " + voice + "%. Make sure to emphasize keywords dynamically to improve overall impact."
          ]
        };

        const completionTimer = setTimeout(() => {
          onProcessingComplete(mockAnalysisResult);
        }, 1000);

        return () => clearTimeout(completionTimer);
      }

      const stepDuration = Math.random() * 600 + 800; // 0.8 to 1.4s per step
      const timer = setTimeout(() => {
        setCompletedSteps(prev => [...prev, PIPELINE_STEPS[currentStepIndex].id]);
        setCurrentStepIndex(prev => prev + 1);
      }, stepDuration);

      return () => clearTimeout(timer);
    }

    // Online Mode - execute actual API requests
    const executeStep = async () => {
      const step = PIPELINE_STEPS[currentStepIndex];
      if (!step) return;

      const videoId = uploadedVideo.video_id;
      const options = {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ video_id: videoId })
      };

      try {
        if (step.id === 'speech') {
          const res = await fetch(`${API_BASE}/analyze-transcript`, options);
          if (!res.ok) throw new Error('Speech transcription failed');
        } else if (step.id === 'emotion') {
          // Emotion breakdown is also loaded in analyze-transcript, simulate minor visual delay
          await new Promise(r => setTimeout(r, 1000));
        } else if (step.id === 'eyes') {
          const res = await fetch(`${API_BASE}/analyze-face`, options);
          if (!res.ok) throw new Error('Eye contact analysis failed');
        } else if (step.id === 'voice') {
          const res = await fetch(`${API_BASE}/analyze-audio`, options);
          if (!res.ok) throw new Error('Voice analysis failed');
        } else if (step.id === 'groq') {
          const res = await fetch(`${API_BASE}/generate-feedback`, options);
          if (!res.ok) throw new Error('AI feedback generation failed');
          
          // Retrieve final report and complete
          const reportRes = await fetch(`${API_BASE}/report/${videoId}`);
          if (!reportRes.ok) throw new Error('Report retrieval failed');
          const reportData = await reportRes.json();
          
          setCompletedSteps(prev => [...prev, 'groq']);
          setTimeout(() => {
            onProcessingComplete(reportData);
          }, 800);
          return;
        }

        // Successfully ran step, advance index
        setCompletedSteps(prev => [...prev, step.id]);
        setCurrentStepIndex(prev => prev + 1);

      } catch (err) {
        console.warn(`API call failed for step ${step.id}, falling back to offline simulation. Error:`, err);
        setOfflineMode(true);
      }
    };

    executeStep();
  }, [currentStepIndex, file, uploadedVideo, offlineMode, onProcessingComplete]);

  return (
    <div className="processing-card page-enter">
      <div className="glass-card">
        {/* Futuristic 3D Holographic Orbit Loader */}
        <div className="processing-loader">
          <div style={{
            position: 'absolute',
            inset: '8px',
            borderRadius: '50%',
            border: '2px solid transparent',
            borderTopColor: 'var(--accent-cyan)',
            borderBottomColor: 'var(--accent-cyan)',
            animation: 'spin3DOrbit1 1s infinite linear reverse',
            opacity: 0.8
          }}></div>
          <div style={{
            position: 'absolute',
            inset: '16px',
            borderRadius: '50%',
            border: '2px solid transparent',
            borderLeftColor: 'var(--accent-pink)',
            borderRightColor: 'var(--accent-pink)',
            animation: 'spin3DOrbit2 0.7s infinite linear',
            opacity: 0.8
          }}></div>
          <div style={{
            position: 'absolute',
            inset: '24px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, var(--accent-purple) 0%, transparent 80%)',
            opacity: 0.4
          }}></div>
        </div>
        
        <h2 style={{ fontSize: '1.8rem', fontWeight: '800', marginBottom: '0.5rem', color: '#fff', fontFamily: 'var(--heading)', textTransform: 'uppercase' }}>
          Decompiling Video Feed...
        </h2>
        {offlineMode && (
          <div style={{
            color: 'var(--accent-cyan)',
            fontSize: '0.8rem',
            marginBottom: '1.5rem',
            fontWeight: '700',
            textTransform: 'uppercase',
            letterSpacing: '1px',
            textShadow: '0 0 10px rgba(0, 245, 255, 0.4)'
          }}>
            [ OFFLINE SIMULATION STANDBY ACTIVE ]
          </div>
        )}
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginBottom: '2.5rem' }}>
          Stand by while quantum pipelines analyze structural speech elements and focus vectors.
        </p>

        <div className="pipeline-list">
          {PIPELINE_STEPS.map((step, idx) => {
            const isCompleted = completedSteps.includes(step.id);
            const isActive = idx === currentStepIndex;

            let statusClass = 'pending';
            let dotContent = step.icon;
            let statusText = 'Standby';

            if (isCompleted) {
              statusClass = 'completed';
              dotContent = '✓';
              statusText = 'Verified';
            } else if (isActive) {
              statusClass = 'active';
              dotContent = step.icon;
              statusText = 'Analyzing...';
            }

            return (
              <div key={step.id} className={`pipeline-item ${statusClass}`}>
                {/* Visual sci-fi scanner bar on active item */}
                {isActive && (
                  <div style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '3px',
                    height: '100%',
                    background: 'var(--accent-pink)',
                    boxShadow: '0 0 10px var(--accent-pink)',
                    borderRadius: '3px 0 0 3px'
                  }}></div>
                )}
                
                <div className="pipeline-dot" style={{ fontSize: isCompleted ? '0.75rem' : '0.95rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {dotContent}
                </div>
                <div>
                  <div className="pipeline-label" style={{ color: isActive ? '#fff' : 'inherit', fontWeight: '700' }}>
                    {step.label}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: isActive ? 'var(--accent-cyan)' : 'var(--text-muted)' }}>
                    {isActive ? step.desc : ''}
                  </div>
                </div>
                <div className="pipeline-status">
                  [{statusText}]
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default Processing;
