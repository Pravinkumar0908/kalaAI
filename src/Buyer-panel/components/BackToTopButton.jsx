// src/Buyer-panel/components/BackToTopButton.jsx
import React, { useState, useEffect } from "react";
import { FaArrowUp } from "react-icons/fa";

const SIZE = 48;

function getWavePath(width, height, amplitude, frequency, phase, fillPercent) {
  // fillPercent: 0 (bottom) to 1 (top)
  const waveHeight = (1 - fillPercent) * height;
  let path = `M 0,${height} `;
  // Draw the left to right wave
  for (let x = 0; x <= width; x += 1) {
    const y =
      waveHeight +
      amplitude *
        Math.sin((2 * Math.PI * frequency * (x + phase)) / width);
    path += `L ${x},${y} `;
  }
  // Right,bottom-left close
  path += `L ${width},${height} L 0,${height} Z`;
  return path;
}

const BackToTopButton = () => {
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);
  const [wavePhase, setWavePhase] = useState(0);

  // Track animated wave phase for wave movement (optional for paniness)
  useEffect(() => {
    let raf;
    const animate = () => {
      setWavePhase((prev) => prev + 1.5);
      raf = requestAnimationFrame(animate);
    };
    animate();
    return () => cancelAnimationFrame(raf);
  }, []);

  // Track scroll progress
  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const winHeight = window.innerHeight;
      const docHeight = document.documentElement.scrollHeight;
      const percent = Math.min(1, scrollTop / (docHeight - winHeight || 1));
      setProgress(percent);
      setVisible(scrollTop > 200);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Wave path and gradient fill
  const W = SIZE, H = SIZE;
  const amplitude = 4; // height of waves
  const frequency = 2; // number of waves (wave count)
  const path = getWavePath(
    W,
    H,
    amplitude,
    frequency,
    wavePhase,
    progress
  );

  return (
    <button
      aria-label="Back to top"
      onClick={scrollToTop}
      className={`
        fixed bottom-8 right-6 z-50 flex items-center justify-center
        w-12 h-12 rounded-full bg-blue-600 shadow-xl border-2 border-white select-none
        transition-all duration-300 hover:bg-blue-700 hover:scale-110
        ${visible ? "opacity-90 translate-y-0" : "opacity-0 pointer-events-none translate-y-6"}
      `}
      style={{ transition: "opacity 0.3s, transform 0.3s" }}
    >
      {/* SVG wave container */}
      <svg
        width={SIZE}
        height={SIZE}
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="absolute top-0 left-0 rounded-full overflow-hidden"
        style={{ zIndex: 1, pointerEvents: "none" }}
      >
        <defs>
          <linearGradient id="water-gradient" x1="0" y1="0" x2="0" y2={SIZE}>
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="75%" stopColor="#2563eb" />
            <stop offset="100%" stopColor="#9333ea" />
          </linearGradient>
        </defs>
        {/* Glass effect soft bg */}
        <circle cx={W / 2} cy={H / 2} r={W / 2 - 2} fill="#e0e7ff" opacity="0.12" />
        {/* Water wave */}
        <path
          d={path}
          fill="url(#water-gradient)"
          fillOpacity="0.75"
          style={{ transition: "d 0.28s" }}
        />
      </svg>
      {/* Arrow */}
      <span className="relative z-10 flex items-center justify-center w-full h-full">
        <FaArrowUp className="w-5 h-5" />
      </span>
    </button>
  );
};

export default BackToTopButton;
