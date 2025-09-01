// Premium Animation Utilities for Music Player
import React, { useRef, useEffect } from 'react';
import { motion, useSpring, useTransform, useAnimation, AnimationControls } from 'framer-motion';
import { useGesture } from 'react-use-gesture';
import * as THREE from 'three';
import { Box, styled } from '@mui/material';

// Premium spring configurations
export const premiumSpringConfig = {
  gentle: { type: 'spring', stiffness: 120, damping: 14 },
  wobbly: { type: 'spring', stiffness: 180, damping: 12 },
  stiff: { type: 'spring', stiffness: 200, damping: 14 },
  slow: { type: 'spring', stiffness: 280, damping: 60 },
  molasses: { type: 'spring', stiffness: 280, damping: 120 }
} as const;

// Premium easing curves
export const premiumEasing = {
  easeInOut: [0.4, 0, 0.2, 1],
  easeOut: [0, 0, 0.2, 1],
  easeIn: [0.4, 0, 1, 1],
  bounce: [0.68, -0.55, 0.265, 1.55],
  backOut: [0.34, 1.56, 0.64, 1],
  circOut: [0.075, 0.82, 0.165, 1]
} as const;

// Glassmorphism styled component
export const GlassmorphicBox = styled(motion.div)(({ theme }) => ({
  background: 'rgba(255, 255, 255, 0.1)',
  backdropFilter: 'blur(20px)',
  WebkitBackdropFilter: 'blur(20px)',
  border: '1px solid rgba(255, 255, 255, 0.2)',
  borderRadius: '16px',
  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
  position: 'relative',
  overflow: 'hidden',
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '1px',
    background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.4), transparent)',
  }
}));

// Magnetic hover effect hook
export const useMagneticHover = (strength = 0.3) => {
  const controls = useAnimation();
  
  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    
    controls.start({
      x: x * strength,
      y: y * strength,
      transition: { type: 'spring', stiffness: 200, damping: 20 }
    });
  };
  
  const handleMouseLeave = () => {
    controls.start({
      x: 0,
      y: 0,
      transition: { type: 'spring', stiffness: 200, damping: 20 }
    });
  };
  
  return {
    controls,
    onMouseMove: handleMouseMove,
    onMouseLeave: handleMouseLeave
  };
};

// Ripple effect component
interface RippleEffectProps {
  children: React.ReactNode;
  color?: string;
  duration?: number;
}

export const RippleEffect: React.FC<RippleEffectProps> = ({ 
  children, 
  color = 'rgba(255, 255, 255, 0.6)', 
  duration = 600 
}) => {
  const rippleRef = useRef<HTMLDivElement>(null);
  
  const createRipple = (e: React.MouseEvent<HTMLDivElement>) => {
    const container = rippleRef.current;
    if (!container) return;
    
    const rect = container.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = e.clientX - rect.left - size / 2;
    const y = e.clientY - rect.top - size / 2;
    
    const ripple = document.createElement('span');
    ripple.style.cssText = `
      position: absolute;
      border-radius: 50%;
      transform: scale(0);
      animation: ripple ${duration}ms linear;
      background-color: ${color};
      width: ${size}px;
      height: ${size}px;
      left: ${x}px;
      top: ${y}px;
    `;
    
    container.appendChild(ripple);
    
    setTimeout(() => {
      ripple.remove();
    }, duration);
  };
  
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      @keyframes ripple {
        to {
          transform: scale(4);
          opacity: 0;
        }
      }
    `;
    document.head.appendChild(style);
    return () => style.remove();
  }, []);
  
  return (
    <Box
      ref={rippleRef}
      sx={{ 
        position: 'relative', 
        overflow: 'hidden',
        cursor: 'pointer'
      }}
      onClick={createRipple}
    >
      {children}
    </Box>
  );
};

// Particle system component for music visualization
interface ParticleSystemProps {
  isPlaying: boolean;
  color?: string;
  particleCount?: number;
}

export const ParticleSystem: React.FC<ParticleSystemProps> = ({ 
  isPlaying, 
  color = '#2196f3',
  particleCount = 50 
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const particlesRef = useRef<THREE.Points | null>(null);
  
  useEffect(() => {
    if (!mountRef.current) return;
    
    // Scene setup
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, 1, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    
    renderer.setSize(400, 400);
    renderer.setClearColor(0x000000, 0);
    mountRef.current.appendChild(renderer.domElement);
    
    // Particles
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const velocities = new Float32Array(particleCount * 3);
    
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 10;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 10;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 10;
      
      velocities[i * 3] = (Math.random() - 0.5) * 0.02;
      velocities[i * 3 + 1] = (Math.random() - 0.5) * 0.02;
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.02;
    }
    
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('velocity', new THREE.BufferAttribute(velocities, 3));
    
    const material = new THREE.PointsMaterial({
      color: new THREE.Color(color),
      size: 2,
      transparent: true,
      opacity: 0.8
    });
    
    const particles = new THREE.Points(geometry, material);
    scene.add(particles);
    
    camera.position.z = 5;
    
    sceneRef.current = scene;
    rendererRef.current = renderer;
    particlesRef.current = particles;
    
    return () => {
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
      geometry.dispose();
      material.dispose();
    };
  }, [color, particleCount]);
  
  useEffect(() => {
    if (!isPlaying || !sceneRef.current || !rendererRef.current || !particlesRef.current) return;
    
    let animationId: number;
    
    const animate = () => {
      const positions = particlesRef.current!.geometry.attributes.position.array as Float32Array;
      const velocities = particlesRef.current!.geometry.attributes.velocity.array as Float32Array;
      
      for (let i = 0; i < particleCount; i++) {
        positions[i * 3] += velocities[i * 3];
        positions[i * 3 + 1] += velocities[i * 3 + 1];
        positions[i * 3 + 2] += velocities[i * 3 + 2];
        
        // Wrap around
        if (Math.abs(positions[i * 3]) > 5) velocities[i * 3] *= -1;
        if (Math.abs(positions[i * 3 + 1]) > 5) velocities[i * 3 + 1] *= -1;
        if (Math.abs(positions[i * 3 + 2]) > 5) velocities[i * 3 + 2] *= -1;
      }
      
      particlesRef.current!.geometry.attributes.position.needsUpdate = true;
      particlesRef.current!.rotation.x += 0.001;
      particlesRef.current!.rotation.y += 0.002;
      
      rendererRef.current!.render(sceneRef.current!, new THREE.PerspectiveCamera(75, 1, 0.1, 1000));
      animationId = requestAnimationFrame(animate);
    };
    
    animate();
    
    return () => {
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
    };
  }, [isPlaying, particleCount]);
  
  return (
    <Box
      ref={mountRef}
      sx={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        opacity: isPlaying ? 1 : 0,
        transition: 'opacity 0.3s ease'
      }}
    />
  );
};

// Liquid morphing transition component
interface LiquidTransitionProps {
  children: React.ReactNode;
  trigger: boolean;
  className?: string;
}

export const LiquidTransition: React.FC<LiquidTransitionProps> = ({ 
  children, 
  trigger, 
  className 
}) => {
  return (
    <motion.div
      className={className}
      animate={trigger ? 'morphed' : 'normal'}
      variants={{
        normal: {
          borderRadius: '8px',
          scale: 1,
          rotate: 0,
          transition: {
            duration: 0.8,
            ease: [0.68, -0.55, 0.265, 1.55]
          }
        },
        morphed: {
          borderRadius: ['8px', '50%', '8px'],
          scale: [1, 1.1, 1],
          rotate: [0, 180, 360],
          transition: {
            duration: 0.8,
            ease: [0.68, -0.55, 0.265, 1.55],
            times: [0, 0.5, 1]
          }
        }
      }}
    >
      {children}
    </motion.div>
  );
};

// Waveform visualization component
interface WaveformVisualizerProps {
  audioData?: Uint8Array;
  color?: string;
  height?: number;
  isPlaying?: boolean;
}

export const WaveformVisualizer: React.FC<WaveformVisualizerProps> = ({
  audioData,
  color = '#2196f3',
  height = 60,
  isPlaying = false
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      if (audioData) {
        const barWidth = canvas.width / audioData.length;
        const gradient = ctx.createLinearGradient(0, canvas.height, 0, 0);
        gradient.addColorStop(0, color);
        gradient.addColorStop(1, color + '80');
        
        ctx.fillStyle = gradient;
        
        for (let i = 0; i < audioData.length; i++) {
          const barHeight = (audioData[i] / 255) * canvas.height * 0.8;
          const x = i * barWidth;
          const y = canvas.height - barHeight;
          
          ctx.fillRect(x, y, barWidth - 1, barHeight);
        }
      } else if (isPlaying) {
        // Fallback animation
        const time = Date.now() * 0.003;
        const barCount = 32;
        const barWidth = canvas.width / barCount;
        
        const gradient = ctx.createLinearGradient(0, canvas.height, 0, 0);
        gradient.addColorStop(0, color);
        gradient.addColorStop(1, color + '80');
        ctx.fillStyle = gradient;
        
        for (let i = 0; i < barCount; i++) {
          const barHeight = (Math.sin(time + i * 0.5) * 0.5 + 0.5) * canvas.height * 0.6;
          const x = i * barWidth;
          const y = canvas.height - barHeight;
          
          ctx.fillRect(x, y, barWidth - 1, barHeight);
        }
      }
    };
    
    draw();
    
    if (isPlaying) {
      const animationId = requestAnimationFrame(draw);
      return () => cancelAnimationFrame(animationId);
    }
  }, [audioData, color, height, isPlaying]);
  
  return (
    <canvas
      ref={canvasRef}
      width={300}
      height={height}
      style={{
        width: '100%',
        height: `${height}px`,
        borderRadius: '4px'
      }}
    />
  );
};

// Premium tooltip component
interface PremiumTooltipProps {
  children: React.ReactNode;
  content: React.ReactNode;
  delay?: number;
}

export const PremiumTooltip: React.FC<PremiumTooltipProps> = ({ 
  children, 
  content, 
  delay = 500 
}) => {
  const [isVisible, setIsVisible] = React.useState(false);
  const timeoutRef = useRef<NodeJS.Timeout>();
  
  const showTooltip = () => {
    timeoutRef.current = setTimeout(() => setIsVisible(true), delay);
  };
  
  const hideTooltip = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setIsVisible(false);
  };
  
  return (
    <Box 
      sx={{ position: 'relative', display: 'inline-block' }}
      onMouseEnter={showTooltip}
      onMouseLeave={hideTooltip}
    >
      {children}
      <motion.div
        style={{
          position: 'absolute',
          bottom: '120%',
          left: '50%',
          translateX: '-50%',
          pointerEvents: 'none',
          zIndex: 1000
        }}
        initial={{ opacity: 0, scale: 0.8, y: 10 }}
        animate={isVisible ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0, scale: 0.8, y: 10 }}
        transition={{ duration: 0.2, ease: premiumEasing.easeOut }}
      >
        <GlassmorphicBox
          sx={{
            px: 2,
            py: 1,
            whiteSpace: 'nowrap',
            color: 'white',
            fontSize: '0.875rem',
            fontWeight: 500
          }}
        >
          {content}
        </GlassmorphicBox>
      </motion.div>
    </Box>
  );
};