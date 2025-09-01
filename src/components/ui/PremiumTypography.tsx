// Premium Typography System with Custom Fonts and Effects
import React, { useEffect } from 'react';
import { Typography, TypographyProps } from '@mui/material';
import { styled } from '@mui/material/styles';
import { motion } from 'framer-motion';
import { useTheme } from './ThemeProvider';

// Font loading utility
export const loadCustomFonts = () => {
  if (typeof window === 'undefined') return;
  
  // Google Fonts preconnect
  const preconnect1 = document.createElement('link');
  preconnect1.rel = 'preconnect';
  preconnect1.href = 'https://fonts.googleapis.com';
  document.head.appendChild(preconnect1);
  
  const preconnect2 = document.createElement('link');
  preconnect2.rel = 'preconnect';
  preconnect2.href = 'https://fonts.gstatic.com';
  preconnect2.crossOrigin = 'anonymous';
  document.head.appendChild(preconnect2);
  
  // Load Inter font
  const interLink = document.createElement('link');
  interLink.rel = 'stylesheet';
  interLink.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@100;200;300;400;500;600;700;800;900&display=swap';
  document.head.appendChild(interLink);
  
  // Load Poppins font
  const poppinsLink = document.createElement('link');
  poppinsLink.rel = 'stylesheet';
  poppinsLink.href = 'https://fonts.googleapis.com/css2?family=Poppins:wght@100;200;300;400;500;600;700;800;900&display=swap';
  document.head.appendChild(poppinsLink);
  
  // Font display optimization
  const fontDisplay = document.createElement('style');
  fontDisplay.innerHTML = `
    @font-face {
      font-family: 'Inter var';
      font-style: normal;
      font-display: swap;
      font-weight: 100 900;
      src: url('https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyfAZ9hiJ-Ek-_EeA.woff2') format('woff2');
    }
    
    @font-face {
      font-family: 'Poppins';
      font-style: normal;
      font-display: swap;
      font-weight: 100 900;
      src: url('https://fonts.gstatic.com/s/poppins/v20/pxiEyp8kv8JHgFVrJJbecmNE.woff2') format('woff2');
    }
  `;
  document.head.appendChild(fontDisplay);
};

// Fluid typography scale
const fluidScale = (minSize: number, maxSize: number, minVw = 320, maxVw = 1200) => {
  const slope = (maxSize - minSize) / (maxVw - minVw);
  const yIntercept = minSize - slope * minVw;
  return `clamp(${minSize}px, ${yIntercept}px + ${slope * 100}vw, ${maxSize}px)`;
};

// Premium heading component with gradient text and animation
export const PremiumHeading = styled(motion(Typography))<
  TypographyProps & {
    gradient?: boolean;
    animate?: boolean;
    glowEffect?: boolean;
  }
>(({ theme, gradient = false, animate = false, glowEffect = false }) => {
  const themeConfig = (theme as any).premiumConfig;
  
  return {
    fontWeight: 700,
    letterSpacing: '-0.02em',
    lineHeight: 1.2,
    
    ...(gradient && {
      background: themeConfig?.effects?.gradient || `linear-gradient(135deg, ${themeConfig?.primary}, ${themeConfig?.secondary})`,
      backgroundClip: 'text',
      WebkitBackgroundClip: 'text',
      color: 'transparent',
      backgroundSize: '200% 200%',
      
      ...(animate && {
        animation: 'gradient-shift 3s ease infinite',
        '@keyframes gradient-shift': {
          '0%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
          '100%': { backgroundPosition: '0% 50%' },
        },
      }),
    }),
    
    ...(glowEffect && {
      textShadow: `
        0 0 10px ${themeConfig?.effects?.glowColor || themeConfig?.primary}40,
        0 0 20px ${themeConfig?.effects?.glowColor || themeConfig?.primary}20,
        0 0 40px ${themeConfig?.effects?.glowColor || themeConfig?.primary}10
      `,
    }),
    
    // Responsive font sizes
    '&.MuiTypography-h1': {
      fontSize: fluidScale(32, 64),
    },
    '&.MuiTypography-h2': {
      fontSize: fluidScale(28, 48),
    },
    '&.MuiTypography-h3': {
      fontSize: fluidScale(24, 36),
    },
    '&.MuiTypography-h4': {
      fontSize: fluidScale(20, 28),
    },
    '&.MuiTypography-h5': {
      fontSize: fluidScale(18, 24),
    },
    '&.MuiTypography-h6': {
      fontSize: fluidScale(16, 20),
    },
  };
});

// Premium body text with enhanced readability
export const PremiumText = styled(Typography)<
  TypographyProps & {
    enhance?: boolean;
    fadeIn?: boolean;
  }
>(({ theme, enhance = false, fadeIn = false }) => {
  const themeConfig = (theme as any).premiumConfig;
  
  return {
    lineHeight: 1.7,
    letterSpacing: '0.01em',
    
    ...(enhance && {
      textShadow: `0 1px 2px ${themeConfig?.effects?.shadowColor}20`,
      textRendering: 'optimizeLegibility',
      WebkitFontSmoothing: 'antialiased',
      MozOsxFontSmoothing: 'grayscale',
    }),
    
    ...(fadeIn && {
      opacity: 0,
      animation: 'fade-in 0.6s ease forwards',
      '@keyframes fade-in': {
        'to': { opacity: 1 },
      },
    }),
    
    // Responsive font sizes
    '&.MuiTypography-body1': {
      fontSize: fluidScale(16, 18),
    },
    '&.MuiTypography-body2': {
      fontSize: fluidScale(14, 16),
    },
    '&.MuiTypography-caption': {
      fontSize: fluidScale(12, 14),
    },
  };
});

// Typewriter effect component
export const TypewriterText: React.FC<{
  text: string;
  speed?: number;
  delay?: number;
  variant?: TypographyProps['variant'];
  className?: string;
  onComplete?: () => void;
}> = ({ text, speed = 50, delay = 0, variant = 'body1', className, onComplete }) => {
  const [displayText, setDisplayText] = React.useState('');
  const [currentIndex, setCurrentIndex] = React.useState(0);
  
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (currentIndex < text.length) {
        setDisplayText(text.slice(0, currentIndex + 1));
        setCurrentIndex(currentIndex + 1);
      } else if (onComplete) {
        onComplete();
      }
    }, currentIndex === 0 ? delay : speed);
    
    return () => clearTimeout(timeout);
  }, [currentIndex, text, speed, delay, onComplete]);
  
  return (
    <PremiumText variant={variant} className={className}>
      {displayText}
      <motion.span
        animate={{ opacity: [1, 0] }}
        transition={{ duration: 0.5, repeat: Infinity, repeatType: 'reverse' }}
        style={{ borderRight: '2px solid currentColor', paddingRight: '1px' }}
      >
        |
      </motion.span>
    </PremiumText>
  );
};

// Animated counter component
export const AnimatedCounter: React.FC<{
  value: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
  variant?: TypographyProps['variant'];
  className?: string;
}> = ({ value, duration = 1, prefix = '', suffix = '', variant = 'h4', className }) => {
  const [count, setCount] = React.useState(0);
  const countRef = React.useRef(0);
  
  useEffect(() => {
    const startTime = Date.now();
    const startValue = countRef.current;
    
    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / (duration * 1000), 1);
      
      // Easing function for smooth animation
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      const currentValue = Math.floor(startValue + (value - startValue) * easeOutQuart);
      
      setCount(currentValue);
      countRef.current = currentValue;
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };
    
    requestAnimationFrame(animate);
  }, [value, duration]);
  
  return (
    <PremiumHeading variant={variant} className={className} gradient>
      {prefix}{count.toLocaleString()}{suffix}
    </PremiumHeading>
  );
};

// Text reveal animation component
export const RevealText: React.FC<{
  children: string;
  variant?: TypographyProps['variant'];
  delay?: number;
  stagger?: number;
  className?: string;
}> = ({ children, variant = 'body1', delay = 0, stagger = 0.02, className }) => {
  const words = children.split(' ');
  
  return (
    <PremiumText variant={variant} className={className} component="div">
      {words.map((word, index) => (
        <motion.span
          key={index}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.5,
            delay: delay + index * stagger,
            ease: 'easeOut',
          }}
          style={{ display: 'inline-block', marginRight: '0.3em' }}
        >
          {word}
        </motion.span>
      ))}
    </PremiumText>
  );
};

// Marquee text component
export const MarqueeText: React.FC<{
  children: string;
  speed?: number;
  variant?: TypographyProps['variant'];
  className?: string;
  pauseOnHover?: boolean;
}> = ({ children, speed = 50, variant = 'body1', className, pauseOnHover = true }) => {
  const [isPaused, setIsPaused] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const textRef = React.useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    const container = containerRef.current;
    const text = textRef.current;
    
    if (!container || !text) return;
    
    const containerWidth = container.offsetWidth;
    const textWidth = text.offsetWidth;
    
    if (textWidth <= containerWidth) return;
    
    const distance = textWidth + containerWidth;
    const duration = distance / speed;
    
    text.style.animation = isPaused 
      ? `marquee ${duration}s linear infinite paused`
      : `marquee ${duration}s linear infinite`;
    
    // Add keyframes if not already present
    if (!document.querySelector('#marquee-keyframes')) {
      const style = document.createElement('style');
      style.id = 'marquee-keyframes';
      style.innerHTML = `
        @keyframes marquee {
          0% { transform: translateX(100%); }
          100% { transform: translateX(-100%); }
        }
      `;
      document.head.appendChild(style);
    }
  }, [speed, isPaused, children]);
  
  return (
    <div
      ref={containerRef}
      style={{ 
        overflow: 'hidden',
        whiteSpace: 'nowrap',
        width: '100%',
      }}
      onMouseEnter={pauseOnHover ? () => setIsPaused(true) : undefined}
      onMouseLeave={pauseOnHover ? () => setIsPaused(false) : undefined}
    >
      <PremiumText
        ref={textRef}
        variant={variant}
        className={className}
        style={{ 
          display: 'inline-block',
          paddingLeft: '100%',
        }}
      >
        {children}
      </PremiumText>
    </div>
  );
};

// Font loader hook
export const useFontLoader = () => {
  const [fontsLoaded, setFontsLoaded] = React.useState(false);
  
  useEffect(() => {
    loadCustomFonts();
    
    // Check if fonts are loaded
    if ('fonts' in document) {
      Promise.all([
        (document as any).fonts.load('400 16px Inter'),
        (document as any).fonts.load('400 16px Poppins'),
      ]).then(() => {
        setFontsLoaded(true);
      }).catch(() => {
        // Fallback after timeout
        setTimeout(() => setFontsLoaded(true), 3000);
      });
    } else {
      // Fallback for browsers without font loading API
      setTimeout(() => setFontsLoaded(true), 1000);
    }
  }, []);
  
  return fontsLoaded;
};

// Typography showcase component for theme preview
export const TypographyShowcase: React.FC = () => {
  const { themeConfig } = useTheme();
  
  return (
    <div style={{ padding: '24px', color: themeConfig.text.primary }}>
      <PremiumHeading variant="h1" gradient animate style={{ marginBottom: '16px' }}>
        Premium Typography
      </PremiumHeading>
      
      <PremiumHeading variant="h2" glowEffect style={{ marginBottom: '12px' }}>
        Beautiful Headings
      </PremiumHeading>
      
      <PremiumText variant="body1" enhance style={{ marginBottom: '16px' }}>
        Enhanced body text with improved readability and subtle shadow effects. 
        This text demonstrates the premium typography system with optimized line height, 
        letter spacing, and font smoothing for the best reading experience.
      </PremiumText>
      
      <div style={{ marginBottom: '16px' }}>
        <TypewriterText 
          text="Typewriter effect for dynamic content presentation"
          speed={30}
        />
      </div>
      
      <AnimatedCounter 
        value={12345} 
        prefix="Songs: " 
        duration={2}
        style={{ marginBottom: '16px' }}
      />
      
      <RevealText delay={0.5} stagger={0.05}>
        Text reveal animation with staggered word appearance
      </RevealText>
      
      <div style={{ marginTop: '16px', maxWidth: '300px' }}>
        <MarqueeText speed={30}>
          Marquee text that scrolls when content is too long to fit in the container
        </MarqueeText>
      </div>
    </div>
  );
};

export default {
  PremiumHeading,
  PremiumText,
  TypewriterText,
  AnimatedCounter,
  RevealText,
  MarqueeText,
  TypographyShowcase,
  loadCustomFonts,
  useFontLoader,
};