import React, { useEffect, useRef } from 'react';

function TelemetryBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let animationFrameId;

    // Set canvas sizes
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Characters list (binary, hex, and cyber symbols)
    const chars = "01010101ABCDEFUX🧬⚡[SYS][AI][LOCK]".split("");
    const fontSize = 12;
    
    // Recalculate columns on resize
    let columns = Math.floor(canvas.width / fontSize) + 1;
    let yPositions = Array(columns).fill(0).map(() => Math.random() * -500);

    const draw = () => {
      // Clear with soft black overlay to let streams fade
      ctx.fillStyle = 'rgba(4, 2, 0, 0.05)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Cyber yellow telemetry character style
      ctx.fillStyle = 'rgba(255, 234, 0, 0.06)'; // Soft yellow glow
      ctx.font = `${fontSize}px Courier New, monospace`;

      for (let i = 0; i < yPositions.length; i++) {
        const char = chars[Math.floor(Math.random() * chars.length)];
        const x = i * fontSize;
        const y = yPositions[i];

        ctx.fillText(char, x, y);

        if (y > canvas.height && Math.random() > 0.98) {
          yPositions[i] = 0;
        } else {
          yPositions[i] = y + fontSize;
        }
      }
    };

    const render = () => {
      draw();
      animationFrameId = requestAnimationFrame(render);
    };
    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: -2,
        pointerEvents: 'none',
        opacity: 0.8
      }}
    />
  );
}

export default TelemetryBackground;
