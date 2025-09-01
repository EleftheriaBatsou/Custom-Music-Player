// Audio Visualizer Component - FRD Section 2.3.5
import React, { useEffect, useRef, useState, memo, useCallback, useMemo } from 'react';
import { Box, useTheme } from '@mui/material';
import { useAppSelector } from '../../store';
import type { VisualizationMode } from '../../types';

interface AudioVisualizerProps {
  isPlaying: boolean;
  height?: number;
  width?: number;
  barCount?: number;
  color?: string;
  style?: VisualizationMode;
  audioElement?: HTMLAudioElement;
  enableHighQuality?: boolean;
}

export const AudioVisualizer: React.FC<AudioVisualizerProps> = memo(({
  isPlaying,
  height = 60,
  width,
  barCount = 32,
  color,
  style = 'bars',
  audioElement,
  enableHighQuality = true,
}) => {
  const theme = useTheme();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | null>(null);
  const sourceRef = useRef<MediaElementAudioSourceNode | null>(null);
  const [audioContext, setAudioContext] = useState<AudioContext | null>(null);
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);
  const [dataArray, setDataArray] = useState<Uint8Array | null>(null);
  
  // Get premium settings from Redux
  const { premium } = useAppSelector(state => state.settings);
  const isVisualizerEnabled = premium.featuresEnabled.audioVisualizer;

  const primaryColor = useMemo(() => color || theme.palette.primary.main, [color, theme.palette.primary.main]);
  const actualWidth = useMemo(() => width || (barCount * 4), [width, barCount]);
  const fftSize = useMemo(() => enableHighQuality ? 256 : 128, [enableHighQuality]);

  useEffect(() => {
    // Initialize audio context and analyser
    if (isPlaying && !audioContext && audioElement && isVisualizerEnabled) {
      try {
        const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
        const analyserNode = ctx.createAnalyser();
        analyserNode.fftSize = fftSize;
        analyserNode.smoothingTimeConstant = 0.8;
        analyserNode.minDecibels = -90;
        analyserNode.maxDecibels = -10;
        
        // Create media source from audio element
        if (!sourceRef.current) {
          sourceRef.current = ctx.createMediaElementSource(audioElement);
        }
        
        // Connect audio graph: source -> analyser -> destination
        sourceRef.current.connect(analyserNode);
        sourceRef.current.connect(ctx.destination);
        
        const bufferLength = analyserNode.frequencyBinCount;
        const dataArr = new Uint8Array(bufferLength);

        setAudioContext(ctx);
        setAnalyser(analyserNode);
        setDataArray(dataArr);
      } catch (error) {
        console.warn('AudioContext not supported:', error);
      }
    }
  }, [isPlaying, audioContext, audioElement, isVisualizerEnabled, fftSize]);

  // Animation and drawing logic moved to useEffect
  useEffect(() => {
    const animate = () => {
      if (!analyser || !dataArray) return;

      const canvas = canvasRef.current;
      if (!canvas) return;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      analyser.getByteFrequencyData(dataArray);

      if (style === 'bars') {
        drawBars(ctx, dataArray, canvas.width, canvas.height);
      } else if (style === 'wave') {
        drawWave(ctx, dataArray, canvas.width, canvas.height);
      } else if (style === 'circle') {
        drawCircle(ctx, dataArray, canvas.width, canvas.height);
      }

      if (isPlaying && isVisualizerEnabled) {
        animationRef.current = requestAnimationFrame(animate);
      }
    };

    if (isPlaying && analyser && dataArray && isVisualizerEnabled) {
      animate();
    } else if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
        animationRef.current = null;
      }
    };
  }, [analyser, dataArray, style, isPlaying, isVisualizerEnabled, drawBars, drawWave, drawCircle]);

  const drawBars = useCallback((ctx: CanvasRenderingContext2D, data: Uint8Array, width: number, height: number) => {
    const barWidth = width / barCount;
    const gradient = ctx.createLinearGradient(0, height, 0, 0);
    gradient.addColorStop(0, primaryColor);
    gradient.addColorStop(1, theme.palette.primary.light);
    
    // Use requestAnimationFrame for smoother rendering
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < barCount; i++) {
      const dataIndex = Math.floor((i / barCount) * data.length);
      const barHeight = (data[dataIndex] / 255) * height * 0.8;
      const barX = i * barWidth + 1;
      const barY = height - barHeight;
      
      // Add slight glow effect for premium
      if (premium.featuresEnabled.audioVisualizer) {
        ctx.shadowColor = primaryColor;
        ctx.shadowBlur = 4;
      }
      
      ctx.fillStyle = gradient;
      ctx.fillRect(barX, barY, barWidth - 2, barHeight);
      
      ctx.shadowBlur = 0;
    }
  }, [barCount, primaryColor, theme.palette.primary.light, premium.featuresEnabled.audioVisualizer]);

  const drawWave = useCallback((ctx: CanvasRenderingContext2D, data: Uint8Array, width: number, height: number) => {
    ctx.clearRect(0, 0, width, height);
    ctx.strokeStyle = primaryColor;
    ctx.lineWidth = premium.featuresEnabled.audioVisualizer ? 3 : 2;
    
    if (premium.featuresEnabled.audioVisualizer) {
      ctx.shadowColor = primaryColor;
      ctx.shadowBlur = 6;
    }
    
    ctx.beginPath();

    const sliceWidth = width / data.length;
    let x = 0;

    for (let i = 0; i < data.length; i++) {
      const v = data[i] / 255;
      const y = (v * height) / 2 + height / 4;

      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }

      x += sliceWidth;
    }

    ctx.stroke();
    ctx.shadowBlur = 0;
  }, [primaryColor, premium.featuresEnabled.audioVisualizer]);

  const drawCircle = useCallback((ctx: CanvasRenderingContext2D, data: Uint8Array, width: number, height: number) => {
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) / 4;

    ctx.clearRect(0, 0, width, height);
    ctx.strokeStyle = primaryColor;
    ctx.lineWidth = premium.featuresEnabled.audioVisualizer ? 3 : 2;
    
    if (premium.featuresEnabled.audioVisualizer) {
      ctx.shadowColor = primaryColor;
      ctx.shadowBlur = 8;
    }

    for (let i = 0; i < data.length; i++) {
      const angle = (i / data.length) * Math.PI * 2;
      const amplitude = (data[i] / 255) * radius * 0.5;
      
      const x1 = centerX + Math.cos(angle) * radius;
      const y1 = centerY + Math.sin(angle) * radius;
      const x2 = centerX + Math.cos(angle) * (radius + amplitude);
      const y2 = centerY + Math.sin(angle) * (radius + amplitude);

      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
    
    ctx.shadowBlur = 0;
  }, [primaryColor, premium.featuresEnabled.audioVisualizer]);

  // Fallback animation when no audio context is available
  const drawFallbackAnimation = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const time = Date.now() * 0.003;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (style === 'bars') {
      const barWidth = canvas.width / barCount;
      const gradient = ctx.createLinearGradient(0, canvas.height, 0, 0);
      gradient.addColorStop(0, primaryColor);
      gradient.addColorStop(1, theme.palette.primary.light);

      for (let i = 0; i < barCount; i++) {
        const barHeight = (Math.sin(time + i * 0.5) * 0.5 + 0.5) * canvas.height * 0.6;
        
        ctx.fillStyle = gradient;
        ctx.fillRect(
          i * barWidth + 1,
          canvas.height - barHeight,
          barWidth - 2,
          barHeight
        );
      }
    }

    if (isPlaying) {
      animationRef.current = requestAnimationFrame(drawFallbackAnimation);
    }
  };

  useEffect(() => {
    if (isPlaying && !audioContext) {
      // Use fallback animation if no audio context
      drawFallbackAnimation();
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isPlaying, audioContext]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      if (audioContext) {
        audioContext.close();
      }
    };
  }, [audioContext]);

  if (!isVisualizerEnabled) {
    return (
      <Box
        sx={{
          width: '100%',
          height,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: 'rgba(0,0,0,0.1)',
          borderRadius: 1,
          color: 'text.secondary',
        }}
      >
        Audio Visualizer (Premium)
      </Box>
    );
  }

  return (
    <Box
      sx={{
        width: '100%',
        height,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(0,0,0,0.2)',
        borderRadius: 1,
        position: 'relative',
      }}
    >
      <canvas
        ref={canvasRef}
        width={actualWidth}
        height={height}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          filter: premium.featuresEnabled.audioVisualizer ? 'none' : 'blur(2px) opacity(0.3)',
        }}
      />
    </Box>
  );
});

AudioVisualizer.displayName = 'AudioVisualizer';