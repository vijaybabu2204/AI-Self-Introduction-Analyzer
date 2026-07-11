import React, { useState, useEffect } from 'react';
import Home from './components/Home';
import Recorder from './components/Recorder';
import Processing from './components/Processing';
import Dashboard from './components/Dashboard';
import History from './components/History';
import TelemetryBackground from './components/TelemetryBackground';

// Initial preloaded simulation items for history to keep the experience polished.
const INITIAL_HISTORY = [
  {
    fileName: 'job_interview_practice.mp4',
    fileSize: '18.2 MB',
    date: 'Jul 8, 2026',
    score: 86,
    confidence: 82,
    eyeContact: 81,
    voice: 85,
    grammar: 89,
    emotion: 'Professional & Focused',
    wpm: 142,
    fillerCount: 4,
    emotions: [
      { name: 'Confidence', value: 82 },
      { name: 'Friendly/Joy', value: 24 },
      { name: 'Neutral', value: 12 },
      { name: 'Anxiety', value: 6 }
    ],
    transcript: "Hello, my name is Vijay and I'm applying for the Software Engineering role. [um] I have three years of experience building applications using React and Node.js. In my previous role, [like] I designed a dashboard that increased speed by thirty percent. [like] I look forward to contributing to your team. [um] Thank you.",
    suggestions: [
      "Good overall volume and posture. You structured your career points nicely and presented key performance stats confidently.",
      "You had a habit of swaying slightly and looking down when introducing your tech stack. Try to ground your posture.",
      "Refine transition pauses to silence. Instead of saying '[um] I have three years...', simply pause, gather your eyes, and speak: 'I bring three years of experience...'"
    ]
  },
  {
    fileName: 'elevator_pitch_final.mov',
    fileSize: '22.8 MB',
    date: 'Jul 9, 2026',
    score: 93,
    confidence: 90,
    eyeContact: 91,
    voice: 94,
    grammar: 97,
    emotion: 'Engaging & Vibrant',
    wpm: 135,
    fillerCount: 1,
    emotions: [
      { name: 'Confidence', value: 90 },
      { name: 'Friendly/Joy', value: 18 },
      { name: 'Neutral', value: 8 },
      { name: 'Anxiety', value: 2 }
    ],
    transcript: "Hello team, today I am introducing the AI Self Introduction Analyzer. This tool extracts audio and tracks facial metrics in real-time, giving you feedback. [um] I hope you enjoy the walkthrough today. Thank you!",
    suggestions: [
      "Incredible eye contact at 91% engagement. Gaze modulation was stable and friendly.",
      "Speaking speed was near perfect at 135 WPM. Keep this pace.",
      "A single filler 'um' was spoken before presenting the walkthrough. Try to keep transitions fully clean.",
      "Linguistic structure is excellent. No grammar adjustments needed."
    ]
  }
];

function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadedVideo, setUploadedVideo] = useState(null);
  const [currentReport, setCurrentReport] = useState(null);
  const [historyList, setHistoryList] = useState(INITIAL_HISTORY);
  const theme = 'aura';

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', 'aura');
  }, []);

  const handleNavigate = (page) => {
    setCurrentPage(page);
  };

  const handleUploadStart = (file) => {
    setSelectedFile(file);
  };

  const handleUploadComplete = (videoInfo) => {
    setUploadedVideo(videoInfo);
    setCurrentPage('processing');
  };

  const handleProcessingComplete = (result) => {
    setCurrentReport(result);
    // Add current result to history list
    setHistoryList(prev => [result, ...prev]);
    setCurrentPage('dashboard');
  };

  const handleViewReport = (report) => {
    setCurrentReport(report);
    setCurrentPage('dashboard');
  };

  const handleSaveReport = (report) => {
    // Avoid duplicates when saving report from dashboard triggers
    setHistoryList(prev => {
      if (prev.some(item => item.fileName === report.fileName && item.date === report.date)) {
        return prev;
      }
      return [report, ...prev];
    });
  };

  const handleReset = () => {
    setSelectedFile(null);
    setUploadedVideo(null);
    setCurrentReport(null);
    setCurrentPage('home');
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <Home onNavigate={handleNavigate} theme={theme} />;
      case 'upload':
        return (
          <Recorder 
            onUploadStart={handleUploadStart} 
            onUploadComplete={handleUploadComplete} 
            theme={theme}
          />
        );
      case 'processing':
        return (
          <Processing 
            file={selectedFile} 
            uploadedVideo={uploadedVideo}
            onProcessingComplete={handleProcessingComplete} 
          />
        );
      case 'dashboard':
        return (
          <Dashboard 
            report={currentReport} 
            onReset={handleReset}
            onSaveReport={handleSaveReport}
            theme={theme}
          />
        );
      case 'history':
        return (
          <History 
            historyList={historyList} 
            onViewReport={handleViewReport} 
          />
        );
      default:
        return <Home onNavigate={handleNavigate} theme={theme} />;
    }
  };

  return (
    <div className="app-container">
      <TelemetryBackground />
      {/* Premium Navbar */}
      <header className="navbar">
        <div className="logo-container" onClick={handleReset} style={{ cursor: 'pointer' }}>
          <div className="logo-icon">AI</div>
          <span className="logo-text">IntroAnalyzer</span>
        </div>
        <nav className="nav-links" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <span 
            className={`nav-item ${currentPage === 'home' || currentPage === 'upload' || currentPage === 'processing' ? 'active' : ''}`}
            onClick={handleReset}
          >
            Home
          </span>
          <span 
            className={`nav-item ${currentPage === 'dashboard' ? 'active' : ''}`}
            onClick={() => handleNavigate('dashboard')}
            style={{ pointerEvents: currentReport ? 'auto' : 'none', opacity: currentReport ? 1 : 0.4 }}
            title={currentReport ? '' : 'Upload a video to see analysis report'}
          >
            Dashboard
          </span>
          <span 
            className={`nav-item ${currentPage === 'history' ? 'active' : ''}`}
            onClick={() => handleNavigate('history')}
          >
            History
          </span>

        </nav>
      </header>

      {/* Main Content Area */}
      <main className="main-content">
        {renderPage()}
      </main>

      {/* Footer */}
      <footer className="footer">
        <p>© 2026 AI Self Introduction Analyzer. Powered by Groq AI and Advanced Facial Vision models.</p>
      </footer>
    </div>
  );
}

export default App;
