import React, { useRef, useEffect, useState } from 'react';
import { EEGData } from '../types';

interface BrainwaveChartProps {
  history: EEGData[];
}

export default function BrainwaveChart({ history }: BrainwaveChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dims, setDims] = useState({ width: 350, height: 140 });

  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      for (let entry of entries) {
        setDims({
          width: Math.max(100, entry.contentRect.width),
          height: Math.max(80, entry.contentRect.height),
        });
      }
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  const pointCount = 15;
  const recentHistory = history.slice(-pointCount);

  // Generate standard SVG path
  const getSvgPathForWave = (key: 'alpha' | 'beta' | 'theta') => {
    if (recentHistory.length < 2) return '';
    const intervalX = dims.width / (pointCount - 1);
    
    return recentHistory.map((item, index) => {
      const x = index * intervalX;
      // Invert Y so 0 is bottom, 100 is top. Subtract margin.
      const val = item[key];
      const y = dims.height - (val / 100) * (dims.height - 16) - 8;
      
      return `${index === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    }).join(' ');
  };

  const getSvgAreaForWave = (key: 'alpha' | 'beta' | 'theta') => {
    if (recentHistory.length < 2) return '';
    const path = getSvgPathForWave(key);
    const intervalX = dims.width / (pointCount - 1);
    const lastX = (recentHistory.length - 1) * intervalX;
    return `${path} L ${lastX.toFixed(1)} ${dims.height} L 0 ${dims.height} Z`;
  };

  return (
    <div ref={containerRef} className="w-full h-full min-h-[140px] relative overflow-hidden select-none">
      <svg width={dims.width} height={dims.height} className="overflow-visible">
        {/* Horizontal grid lines */}
        {[0.25, 0.5, 0.75].map((ratio, idx) => (
          <line
            key={idx}
            x1="0"
            y1={dims.height * ratio}
            x2={dims.width}
            y2={dims.height * ratio}
            stroke="#f0f4f8"
            strokeWidth="1"
            strokeDasharray="4 4"
          />
        ))}

        {/* Areas */}
        <path
          d={getSvgAreaForWave('alpha')}
          fill="url(#alpha-grad)"
          style={{ transition: 'all 0.8s ease-in-out' }}
        />
        <path
          d={getSvgAreaForWave('beta')}
          fill="url(#beta-grad)"
          style={{ transition: 'all 0.8s ease-in-out' }}
        />
        <path
          d={getSvgAreaForWave('theta')}
          fill="url(#theta-grad)"
          style={{ transition: 'all 0.8s ease-in-out' }}
        />

        {/* Paths */}
        <path
          d={getSvgPathForWave('alpha')}
          fill="none"
          stroke="#378ADD"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ transition: 'all 0.8s ease-in-out' }}
        />
        <path
          d={getSvgPathForWave('beta')}
          fill="none"
          stroke="#1D9E75"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ transition: 'all 0.8s ease-in-out' }}
        />
        <path
          d={getSvgPathForWave('theta')}
          fill="none"
          stroke="#BA7517"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ transition: 'all 0.8s ease-in-out' }}
        />

        {/* Gradients */}
        <defs>
          <linearGradient id="alpha-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#378ADD" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#378ADD" stopOpacity="0.0" />
          </linearGradient>
          <linearGradient id="beta-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1D9E75" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#1D9E75" stopOpacity="0.0" />
          </linearGradient>
          <linearGradient id="theta-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#BA7517" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#BA7517" stopOpacity="0.0" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}
