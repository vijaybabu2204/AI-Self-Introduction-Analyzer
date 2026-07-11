import React, { useState, useEffect, useRef } from 'react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000';

function Recorder({ onUploadStart, onUploadComplete, theme }) {
  // Tabs State
  const [activeTab, setActiveTab] = useState('record'); // 'record' | 'upload'

  // Recorder State
  const [recordState, setRecordState] = useState('idle'); // 'idle' | 'requesting' | 'countdown' | 'recording' | 'saving' | 'error'
  const [countdown, setCountdown] = useState(3);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState('');
  
  const videoRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const timerIntervalRef = useRef(null);
  const countdownIntervalRef = useRef(null);

  // File Upload State
  const [dragging, setDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadState, setUploadState] = useState('idle'); // 'idle' | 'uploading' | 'completed' | 'error'
  const [uploadError, setUploadError] = useState('');
  const [selectedFileName, setSelectedFileName] = useState('');

  // Handle Tab changes
  const handleTabChange = (tab) => {
    if (tab === 'record') {
      setUploadState('idle');
      setUploadProgress(0);
      setUploadError('');
      setSelectedFileName('');
    } else {
      stopStream();
      setRecordState('idle');
      setError('');
    }
    setActiveTab(tab);
  };

  // Request permissions and prep stream
  const startRecordingFlow = async () => {
    setError('');
    setRecordState('requesting');
    
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: "user"
        },
        audio: true
      });
      
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      
      // Enter countdown phase
      setRecordState('countdown');
      setCountdown(3);
    } catch (err) {
      console.error("Media permission error:", err);
      setError("Unable to access camera or microphone. Please ensure permissions are granted.");
      setRecordState('error');
    }
  };

  // Manage Countdown
  useEffect(() => {
    if (recordState !== 'countdown') return;

    countdownIntervalRef.current = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(countdownIntervalRef.current);
          startRecording();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
    };
  }, [recordState]);

  // Start actual recording
  const startRecording = () => {
    setRecordState('recording');
    setDuration(0);
    chunksRef.current = [];

    try {
      // Find supported mime-type
      let options = { mimeType: 'video/webm;codecs=vp9' };
      if (!MediaRecorder.isTypeSupported(options.mimeType)) {
        options = { mimeType: 'video/webm;codecs=vp8' };
        if (!MediaRecorder.isTypeSupported(options.mimeType)) {
          options = { mimeType: 'video/webm' };
          if (!MediaRecorder.isTypeSupported(options.mimeType)) {
            options = { mimeType: '' }; // fallback to default browser format
          }
        }
      }

      const mediaRecorder = new MediaRecorder(streamRef.current, options);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        uploadRecordedVideo();
      };

      // Start recording
      mediaRecorder.start(250);

      // Start duration counter
      timerIntervalRef.current = setInterval(() => {
        setDuration(prev => {
          if (prev >= 59) {
            clearInterval(timerIntervalRef.current);
            stopRecording();
            return 60;
          }
          return prev + 1;
        });
      }, 1000);

    } catch (err) {
      console.error("Failed to start MediaRecorder:", err);
      setError("Failed to initialize video recording standard.");
      setRecordState('error');
      stopStream();
    }
  };

  // Stop recording
  const stopRecording = () => {
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
    }
    
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    
    setRecordState('saving');
    stopStream();
  };

  // Stop camera tracks
  const stopStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  };

  // Upload video blob to FastAPI
  const uploadRecordedVideo = async () => {
    const videoBlob = new Blob(chunksRef.current, { type: 'video/webm' });
    const videoFile = new File([videoBlob], 'intro_capture.webm', { type: 'video/webm' });
    
    // Notify app of upload initiation
    onUploadStart(videoFile);

    const formData = new FormData();
    formData.append('file', videoFile);

    try {
      const response = await fetch(`${API_BASE}/upload-video`, {
        method: 'POST',
        body: formData
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Server upload failed.");
      }

      const data = await response.json();
      
      // Inject returned server video details
      onUploadComplete({
        name: 'recorded_intro.webm',
        size: videoBlob.size,
        video_id: data.video_id
      });
    } catch (err) {
      console.error("Upload error:", err);
      setError(err.message || "Failed uploading recording to API service.");
      setRecordState('error');
    }
  };

  // Drag & Drop File Upload Handlers
  const handleDragOver = (e) => {
    e.preventDefault();
    setDragging(true);
  };

  const handleDragLeave = () => {
    setDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleFileInputChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelect(e.target.files[0]);
    }
  };

  const handleFileSelect = (file) => {
    if (!file) return;

    // Check extension
    const extension = file.name.split('.').pop().toLowerCase();
    if (!['mp4', 'mov', 'webm'].includes(extension)) {
      setUploadError('Only MP4, MOV, and WebM video files are supported.');
      return;
    }

    // Check size (e.g. limit to 50MB)
    if (file.size > 50 * 1024 * 1024) {
      setUploadError('File is too large. Please select a video smaller than 50MB.');
      return;
    }

    setUploadError('');
    setSelectedFileName(file.name);
    setUploadProgress(0);
    setUploadState('uploading');

    // Trigger parent loading state
    onUploadStart(file);

    // Call API with XHR progress monitoring
    const xhr = new XMLHttpRequest();
    const formData = new FormData();
    formData.append('file', file);

    xhr.upload.addEventListener('progress', (e) => {
      if (e.lengthComputable) {
        const percent = Math.round((e.loaded / e.total) * 100);
        setUploadProgress(percent);
      }
    });

    xhr.addEventListener('load', () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const data = JSON.parse(xhr.responseText);
          setUploadState('completed');
          onUploadComplete({
            name: file.name,
            size: file.size,
            video_id: data.video_id
          });
        } catch (err) {
          setUploadError('Failed to process upload server response.');
          setUploadState('error');
        }
      } else {
        let msg = 'Upload failed.';
        try {
          const errData = JSON.parse(xhr.responseText);
          msg = errData.detail || msg;
        } catch (_) {}
        setUploadError(msg);
        setUploadState('error');
      }
    });

    xhr.addEventListener('error', () => {
      setUploadError('Network error during file upload. Please ensure your backend is running.');
      setUploadState('error');
    });

    xhr.open('POST', `${API_BASE}/upload-video`);
    xhr.send(formData);
  };

  // Clean up timers on unmount
  useEffect(() => {
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
      stopStream();
    };
  }, []);

  const formatTime = (secs) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="recorder-container page-enter">
      <div className="glass-card">
        <h2 style={{ fontSize: '1.8rem', fontWeight: '800', marginBottom: '0.5rem', color: '#fff', fontFamily: 'var(--heading)', textTransform: 'uppercase' }}>
          Interview Simulator Portal
        </h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem', fontSize: '0.95rem' }}>
          Grant diagnostics device access to record your elevator pitch, or drop a video file directly into the sandbox.
        </p>

        {/* Navigation Tabs */}
        <div className="recorder-tabs">
          <button 
            className={`tab-button ${activeTab === 'record' ? 'active' : ''}`} 
            onClick={() => handleTabChange('record')}
          >
            🎥 Live Stream Recording
          </button>
          <button 
            className={`tab-button ${activeTab === 'upload' ? 'active' : ''}`} 
            onClick={() => handleTabChange('upload')}
          >
            📤 Holographic File Drop
          </button>
        </div>

        {/* Render Live Recorder Tab */}
        {activeTab === 'record' && (
          <div>
            {recordState === 'idle' ? (
              /* Idle state: Split Calibration Dashboard Console */
              <div className="calibration-console">
                {/* Left Column: Concentric Scanner Ring & Initiate button */}
                <div className="calibration-visual">
                  {/* Outer Orbit */}
                  <div className="visual-ring-1"></div>
                  
                  {/* Inner Orbit */}
                  <div className="visual-ring-2"></div>

                  <span className="visual-icon">📷</span>
                  <p className="visual-status-text">
                    Biometric Feed Offline
                  </p>
                  
                  <button className="btn-primary calibration-btn" onClick={startRecordingFlow}>
                    Initiate Link
                  </button>
                </div>

                {/* Right Column: Pre-Flight Diagnostics Check */}
                <div className="glass-card preflight-checklist">
                  <h4 className="checklist-title">
                    <span>📋</span> Pre-Recording Checklist
                  </h4>
                  
                  <ul className="checklist-items">
                    <li className="checklist-item">
                      <span className="checklist-icon-check">✔</span> Ambient Lighting Calibration
                    </li>
                    <li className="checklist-item">
                      <span className="checklist-icon-check">✔</span> Eye Contact Target Alignment
                    </li>
                    <li className="checklist-item">
                      <span className="checklist-icon-check">✔</span> Unobstructed Facial Landmarks
                    </li>
                    <li className="checklist-item">
                      <span className="checklist-icon-check">✔</span> Vocal Level Amplitude Checks
                    </li>
                    <li className="checklist-item warning">
                      <span className="checklist-icon-warning">⚠</span> Maximum Evaluation Duration: 60 Seconds
                    </li>
                  </ul>
                </div>
              </div>
            ) : (
              <div className={`camera-feed-wrapper ${recordState === 'recording' ? 'recording' : ''}`}>
                <video 
                  ref={videoRef} 
                  className="camera-feed" 
                  autoPlay 
                  playsInline 
                  muted 
                  style={{ display: (recordState === 'countdown' || recordState === 'recording') ? 'block' : 'none' }}
                />

                {/* Corner HUD Sight Overlay */}
                {(recordState === 'countdown' || recordState === 'recording') && (
                  <div style={{ position: 'absolute', inset: '1rem', border: '1px solid rgba(0, 245, 255, 0.12)', pointerEvents: 'none', zIndex: 3 }}>
                    <div style={{ position: 'absolute', top: 0, left: 0, width: '15px', height: '15px', borderTop: '2px solid var(--accent-cyan)', borderLeft: '2px solid var(--accent-cyan)' }}></div>
                    <div style={{ position: 'absolute', top: 0, right: 0, width: '15px', height: '15px', borderTop: '2px solid var(--accent-cyan)', borderRight: '2px solid var(--accent-cyan)' }}></div>
                    <div style={{ position: 'absolute', bottom: 0, left: 0, width: '15px', height: '15px', borderBottom: '2px solid var(--accent-cyan)', borderLeft: '2px solid var(--accent-cyan)' }}></div>
                    <div style={{ position: 'absolute', bottom: 0, right: 0, width: '15px', height: '15px', borderBottom: '2px solid var(--accent-cyan)', borderRight: '2px solid var(--accent-cyan)' }}></div>
                  </div>
                )}

                {/* Access Request State */}
                {recordState === 'requesting' && (
                  <div className="camera-placeholder">
                    <svg className="animate-spin" style={{ animation: 'rotateLoader 1.2s linear infinite', width: '3rem', height: '3rem' }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,0.05)" />
                      <path d="M12 2a10 10 0 0 1 10 10" stroke="var(--accent-cyan)" />
                    </svg>
                    <p style={{ marginTop: '1.25rem', color: 'var(--accent-cyan)', letterSpacing: '1px', textTransform: 'uppercase', fontSize: '0.8rem' }}>Initializing video interface...</p>
                  </div>
                )}

                {/* Countdown timer Overlay */}
                {recordState === 'countdown' && (
                  <div className="countdown-overlay">
                    <p style={{ fontSize: '1.1rem', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '2px' }}>
                      Telemetric capture starts in...
                    </p>
                    <div className="countdown-number">{countdown}</div>
                  </div>
                )}

                {/* Active record metrics overlay */}
                {recordState === 'recording' && (
                  <>
                    <div className="rec-indicator">
                      <div className="rec-dot"></div>
                      <span>LIVE SIMULATOR</span>
                    </div>
                    <div className="timer-badge">
                      {formatTime(duration)} / 01:00
                    </div>

                    {/* Sci-Fi Real-Time Indicators */}
                    <div className="realtime-indicators">
                      <div className="indicator-item">
                        <span className="indicator-icon">🎤</span> MIC FEED: ON
                      </div>
                      <div className="indicator-item">
                        <span className="indicator-icon">📷</span> CAM FEED: ON
                      </div>
                      <div className="indicator-item pulse-green">
                        <span className="indicator-icon">😀</span> FACE DETECTED
                      </div>
                      <div className="indicator-item pulse-green">
                        <span className="indicator-icon">👀</span> GAZE LOCK ACTIVE
                      </div>
                    </div>
                  </>
                )}

                {/* Compiling Upload state */}
                {recordState === 'saving' && (
                  <div className="countdown-overlay">
                    <svg className="animate-spin" style={{ animation: 'rotateLoader 1.2s linear infinite', width: '3rem', height: '3rem' }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,0.05)" />
                      <path d="M12 2a10 10 0 0 1 10 10" stroke="var(--accent-pink)" />
                    </svg>
                    <p style={{ marginTop: '1.25rem', color: '#fff', fontWeight: '800', fontFamily: 'var(--heading)', textTransform: 'uppercase', letterSpacing: '1px' }}>Diagnostics Compiling</p>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.25rem' }}>
                      Pushing stream coordinates to database pipelines...
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Buttons / Errors footer */}
            {error && (
              <div style={{
                color: 'var(--accent-pink)',
                backgroundColor: 'rgba(255, 0, 127, 0.08)',
                border: '1px solid rgba(255, 0, 127, 0.2)',
                borderRadius: '10px',
                padding: '0.9rem 1.25rem',
                fontSize: '0.85rem',
                marginBottom: '1.5rem',
                textAlign: 'left'
              }}>
                ⚠️ ERROR: {error}
              </div>
            )}

            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginTop: '2rem' }}>
              {recordState === 'recording' && (
                <button className="btn-primary" onClick={stopRecording} style={{ background: 'var(--accent-pink)', color: '#fff', boxShadow: '0 0 20px rgba(255, 0, 127, 0.4)', maxWidth: '220px', width: '100%' }}>
                  Terminate Stream
                </button>
              )}

              {recordState === 'error' && (
                <button className="btn-secondary" onClick={startRecordingFlow}>
                  Reset Connections
                </button>
              )}
            </div>
          </div>
        )}

        {/* Render Upload File Tab */}
        {activeTab === 'upload' && (
          <div className="upload-container">
            <div 
              className={`drag-area ${dragging ? 'dragging' : ''}`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <input 
                type="file" 
                accept="video/mp4,video/quicktime,video/webm" 
                onChange={handleFileInputChange} 
                disabled={uploadState === 'uploading'}
              />
              <div className="upload-icon-wrapper">
                <span>🛸</span>
              </div>
              <h3 style={{ color: '#fff', fontSize: '1.35rem', fontWeight: '800', fontFamily: 'var(--heading)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Holographic drop container
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', maxWidth: '450px', lineHeight: '1.6' }}>
                Inject MP4, MOV, or WebM video feed assets directly. Maximum video duration capped at 2 minutes (Max 50MB).
              </p>
              <button className="btn-secondary" style={{ pointerEvents: 'none', marginTop: '1rem' }}>
                Select Asset
              </button>
            </div>

            {/* Uploading Progress */}
            {uploadState === 'uploading' && (
              <div className="progress-container">
                <div className="progress-header">
                  <span style={{ color: 'var(--text-secondary)' }}>Uploading stream asset: <strong>{selectedFileName}</strong>...</span>
                  <span style={{ color: 'var(--accent-cyan)', fontWeight: 'bold' }}>{uploadProgress}%</span>
                </div>
                <div className="progress-track">
                  <div className="progress-bar" style={{ width: `${uploadProgress}%` }}></div>
                </div>
              </div>
            )}

            {/* Uploaded Completed state */}
            {uploadState === 'completed' && (
              <div className="selected-file-details">
                <span className="file-icon" style={{ fontSize: '1.25rem' }}>✓</span>
                <span style={{ color: 'var(--text-primary)', fontSize: '0.9rem' }}>
                  <strong>{selectedFileName}</strong> coordinate upload success. Syncing telemetry...
                </span>
              </div>
            )}

            {/* Upload Error message */}
            {uploadError && (
              <div style={{
                color: 'var(--accent-pink)',
                backgroundColor: 'rgba(255, 0, 127, 0.08)',
                border: '1px solid rgba(255, 0, 127, 0.2)',
                borderRadius: '10px',
                padding: '0.9rem 1.25rem',
                fontSize: '0.85rem',
                marginTop: '1.5rem',
                textAlign: 'left'
              }}>
                ⚠️ ERROR: {uploadError}
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}

export default Recorder;
