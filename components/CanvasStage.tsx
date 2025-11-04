import React, { useRef, useEffect } from 'react';
import type { Mood, Particle } from '../types';
import { MOOD_COLORS } from '../constants';

interface CanvasStageProps {
  dominantMood: Mood;
  classMoodLabel: string;
  onTogglePanel: () => void;
  isBreathingMode: boolean;
}

const NUM_PARTICLES = 15600;
const FLOW_SCALE = 0.002;
const BREATH_CYCLE = {
  inhale: 4000,
  holdIn: 4000,
  exhale: 4000,
  holdOut: 4000,
};
const TOTAL_CYCLE_TIME = Object.values(BREATH_CYCLE).reduce((a, b) => a + b, 0);


const CanvasStage: React.FC<CanvasStageProps> = ({ dominantMood, classMoodLabel, onTogglePanel, isBreathingMode }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameId = useRef<number>();
  const particles = useRef<Particle[]>([]);
  const currentColor = useRef<[number, number, number]>([...MOOD_COLORS.calm]);
  const time = useRef(0);
  const cycleStartTime = useRef(performance.now());

  useEffect(() => {
    if (isBreathingMode) {
      cycleStartTime.current = performance.now();
    }
  }, [isBreathingMode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(dpr, dpr);

    // Initialize particles if they don't exist
    if (particles.current.length === 0) {
      for (let i = 0; i < NUM_PARTICLES; i++) {
        particles.current.push({
          x: Math.random() * rect.width,
          y: Math.random() * rect.height,
          a: Math.random() * Math.PI * 2,
          s: Math.random() * 2 + 0.6,
          vx: 0,
          vy: 0,
        });
      }
    }


    const draw = () => {
      if (!canvasRef.current) return;
      const currentCtx = canvasRef.current.getContext('2d');
      if (!currentCtx) return;
      
      const { width, height } = canvasRef.current.getBoundingClientRect();
      
      let movementFactor = 1.0;

      if (isBreathingMode) {
        const now = performance.now();
        const elapsed = (now - cycleStartTime.current) % TOTAL_CYCLE_TIME;
        let phaseProgress = 0;

        if (elapsed < BREATH_CYCLE.inhale) {
          phaseProgress = elapsed / BREATH_CYCLE.inhale;
          movementFactor = 1.0 + phaseProgress * 0.5;
        } else if (elapsed < BREATH_CYCLE.inhale + BREATH_CYCLE.holdIn) {
          movementFactor = 0.2;
        } else if (elapsed < BREATH_CYCLE.inhale + BREATH_CYCLE.holdIn + BREATH_CYCLE.exhale) {
          phaseProgress = (elapsed - BREATH_CYCLE.inhale - BREATH_CYCLE.holdIn) / BREATH_CYCLE.exhale;
          movementFactor = 1.5 - phaseProgress * 0.5;
        } else {
          movementFactor = 0.2;
        }
        
        time.current += 0.005 * movementFactor * 0.5; // Slow down overall in breath mode
      } else {
        time.current += 0.005;
      }

      // Smoothly transition color
      const targetColor = MOOD_COLORS[dominantMood] || MOOD_COLORS.calm;
      currentColor.current[0] += (targetColor[0] - currentColor.current[0]) * 0.05;
      currentColor.current[1] += (targetColor[1] - currentColor.current[1]) * 0.05;
      currentColor.current[2] += (targetColor[2] - currentColor.current[2]) * 0.05;

      currentCtx.fillStyle = 'rgba(0,0,0,0.05)';
      currentCtx.fillRect(0, 0, width, height);

      particles.current.forEach(p => {
        const n = Math.sin((p.x + p.y) * FLOW_SCALE + time.current) + Math.cos((p.y - p.x) * FLOW_SCALE * 1.1);
        p.a += n * 0.55 * (isBreathingMode ? movementFactor : 1.0);
        p.vx += Math.cos(p.a) * 0.6;
        p.vy += Math.sin(p.a) * 0.6;
        p.vx *= 0.88; // damping
        p.vy *= 0.88;
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0) p.x += width;
        if (p.x > width) p.x -= width;
        if (p.y < 0) p.y += height;
        if (p.y > height) p.y -= height;

        const light = 0.6 + 0.4 * Math.sin(p.a + time.current);
        const [h, s, l] = currentColor.current;
        currentCtx.fillStyle = `hsla(${h},${s}%,${l + 25 * light}%,0.15)`;
        currentCtx.beginPath();
        currentCtx.arc(p.x, p.y, 1.2, 0, Math.PI * 2);
        currentCtx.fill();
      });

      if (isBreathingMode) {
        const now = performance.now();
        const elapsed = (now - cycleStartTime.current) % TOTAL_CYCLE_TIME;
        
        let guideRadius = 50;
        let breathInstruction = '';
        let phaseProgress = 0;

        if (elapsed < BREATH_CYCLE.inhale) {
          phaseProgress = elapsed / BREATH_CYCLE.inhale;
          breathInstruction = 'Breathe In...';
          guideRadius = 50 + 25 * phaseProgress;
        } else if (elapsed < BREATH_CYCLE.inhale + BREATH_CYCLE.holdIn) {
          breathInstruction = 'Hold';
          guideRadius = 75;
        } else if (elapsed < BREATH_CYCLE.inhale + BREATH_CYCLE.holdIn + BREATH_CYCLE.exhale) {
          phaseProgress = (elapsed - BREATH_CYCLE.inhale - BREATH_CYCLE.holdIn) / BREATH_CYCLE.exhale;
          breathInstruction = 'Breathe Out...';
          guideRadius = 75 - 25 * phaseProgress;
        } else {
          breathInstruction = 'Hold';
          guideRadius = 50;
        }

        const centerX = width / 2;
        const centerY = height / 2;
        
        currentCtx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
        currentCtx.lineWidth = 2;
        currentCtx.beginPath();
        currentCtx.arc(centerX, centerY, guideRadius, 0, Math.PI * 2);
        currentCtx.stroke();
        
        currentCtx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        currentCtx.font = '16px sans-serif';
        currentCtx.textAlign = 'center';
        currentCtx.textBaseline = 'middle';
        currentCtx.fillText(breathInstruction, centerX, centerY);
      }


      animationFrameId.current = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, [dominantMood, isBreathingMode]);
  
  // Resize handler
  useEffect(() => {
    const handleResize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      const ctx = canvas.getContext('2d');
      if(ctx) ctx.scale(dpr,dpr);
    };
    window.addEventListener('resize', handleResize);
    handleResize(); // Initial call
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className="relative h-full w-full">
      <canvas ref={canvasRef} className="block w-full h-full bg-black"></canvas>
      <div className="absolute inset-0 pointer-events-none flex items-start justify-between p-3">
        <div className="bg-black/40 border border-white/15 rounded-full px-3 py-1.5 text-xs capitalize">
          Class Mood: {classMoodLabel}
        </div>
        <button
          onClick={onTogglePanel}
          className="pill pointer-events-auto bg-black/40 border border-white/15 rounded-full px-3 py-1.5 text-xs hover:bg-black/60 transition-colors"
        >
          {isBreathingMode ? 'End Breath (B)' : 'Begin Breath (B)'}
        </button>
      </div>
    </div>
  );
};

export default CanvasStage;