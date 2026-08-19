import React, { useRef, useEffect, useState } from 'react';
import { EEGData } from '../types';

interface BrainwaveChartProps {
  history: EEGData[];
}

export default function BrainwaveChart({ history }: BrainwaveChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dims, setDims] = useState({ width: 400, height: 160 });

  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      for (let entry of entries) {
        setDims({
          width: Math.max(100, entry.contentRect.width),
          height: Math.max(100, entry.contentRect.height),
        });
      }
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  const pointCount = 20;
  const recentHistory = history.slice(-pointCount);

  // Generate smooth cubic bezier SVG path for organic EEG waveforms
  const getSmoothSvgPath = (key: 'alpha' | 'beta' | 'theta') => {
    if (recentHistory.length < 2) return '';
    const intervalX = dims.width / (pointCount - 1);
    
    const pts = recentHistory.map((item, index) => {
      const x = index * intervalX;
      const val = item[key];
      const y = dims.height - (val / 100) * (dims.height - 24) - 12;
      return { x, y };
    });

    let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;

    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i];
      const p1 = pts[i + 1];
      const cp1X = (p0.x + (p1.x - p0.x) * 0.5).toFixed(1);
      const cp1Y = p0.y.toFixed(1);
      const cp2X = (p0.x + (p1.x - p0.x) * 0.5).toFixed(1);
      const cp2Y = p1.y.toFixed(1);

      d += ` C ${cp1X} ${cp1Y}, ${cp2X} ${cp2Y}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
    }

    return d;
  };

  const getSmoothSvgArea = (key: 'alpha' | 'beta' | 'theta') => {
    if (recentHistory.length < 2) return '';
    const path = getSmoothSvgPath(key);
    const intervalX = dims.width / (pointCount - 1);
    const lastX = (recentHistory.length - 1) * intervalX;
    return `${path} L ${lastX.toFixed(1)} ${dims.height} L 0 ${dims.height} Z`;
  };

  const lastPoint = recentHistory[recentHistory.length - 1] || { alpha: 50, beta: 50, theta: 30 };
  const lastX = dims.width;
  const lastAlphaY = dims.height - (lastPoint.alpha / 100) * (dims.height - 24) - 12;
  const lastBetaY = dims.height - (lastPoint.beta / 100) * (dims.height - 24) - 12;
  const lastThetaY = dims.height - (lastPoint.theta / 100) * (dims.height - 24) - 12;

  return (
    <div ref={containerRef} className="w-full h-full min-h-[160px] relative overflow-hidden select-none">
      <svg width={dims.width} height={dims.height} className="overflow-visible">
        {/* Background Grid & Sub-lines */}
        {[0.2, 0.4, 0.6, 0.8].map((ratio, idx) => (
          <line
            key={idx}
            x1="0"
            y1={dims.height * ratio}
            x2={dims.width}
            y2={dims.height * ratio}
            stroke="#f1f5f9"
            strokeWidth="1"
            strokeDasharray="4 4"
          />
        ))}

        {/* Gradient Fill Areas */}
        <path d={getSmoothSvgArea('alpha')} fill="url(#alpha-grad)" />
        <path d={getSmoothSvgArea('beta')} fill="url(#beta-grad)" />
        <path d={getSmoothSvgArea('theta')} fill="url(#theta-grad)" />

        {/* Waveform Lines */}
        <path
          d={getSmoothSvgPath('alpha')}
          fill="none"
          stroke="#0284c7"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="transition-all duration-500 ease-out"
        />
        <path
          d={getSmoothSvgPath('beta')}
          fill="none"
          stroke="#059669"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="transition-all duration-500 ease-out"
        />
        <path
          d={getSmoothSvgPath('theta')}
          fill="none"
          stroke="#d97706"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="transition-all duration-500 ease-out"
        />

        {/* Pulsing Live Endpoint Dots */}
        {recentHistory.length > 0 && (
          <g id="live-endpoints">
            {/* Alpha Dot */}
            <circle cx={lastX} cy={lastAlphaY} r="4" fill="#0284c7" className="animate-pulse" />
            {/* Beta Dot */}
            <circle cx={lastX} cy={lastBetaY} r="4" fill="#059669" className="animate-pulse" />
            {/* Theta Dot */}
            <circle cx={lastX} cy={lastThetaY} r="4" fill="#d97706" className="animate-pulse" />
          </g>
        )}

        {/* Color Gradients */}
        <defs>
          <linearGradient id="alpha-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0284c7" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#0284c7" stopOpacity="0.0" />
          </linearGradient>
          <linearGradient id="beta-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#059669" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#059669" stopOpacity="0.0" />
          </linearGradient>
          <linearGradient id="theta-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#d97706" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#d97706" stopOpacity="0.0" />
          </linearGradient>
        </defs>
      </svg>

      {/* Legend Badge */}
      <div className="absolute top-2 right-2 flex items-center gap-3 bg-white/90 backdrop-blur-xs border border-slate-200 px-2.5 py-1 text-[10px] font-extrabold text-slate-700 shadow-xs">
        <span className="flex items-center gap-1 text-sky-700"><span className="w-2 h-2 rounded-full bg-sky-600 inline-block" /> Alpha ({lastPoint.alpha}%)</span>
        <span className="flex items-center gap-1 text-emerald-700"><span className="w-2 h-2 rounded-full bg-emerald-600 inline-block" /> Beta ({lastPoint.beta}%)</span>
        <span className="flex items-center gap-1 text-amber-700"><span className="w-2 h-2 rounded-full bg-amber-600 inline-block" /> Theta ({lastPoint.theta}%)</span>
      </div>
    </div>
  );
}
