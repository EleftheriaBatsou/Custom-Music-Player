// Premium Theme Provider with Advanced Theme System
import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { ThemeProvider as MUIThemeProvider } from '@mui/material/styles';
import { CssBaseline, GlobalStyles } from '@mui/material';
import { PaletteMode } from '@mui/material';
import { 
  createPremiumTheme, 
  createAppTheme, 
  getSystemTheme, 
  watchSystemTheme,
  type PremiumThemeName,
  premiumThemeConfigs
} from '../../styles/theme';
import { AnimatePresence, motion } from 'framer-motion';

interface ThemeContextValue {
  mode: PaletteMode;
  setMode: (mode: PaletteMode | 'system') => void;
  toggleMode: () => void;
  isSystemMode: boolean;
  // Premium theme features
  premiumTheme: PremiumThemeName;
  setPremiumTheme: (theme: PremiumThemeName) => void;
  availableThemes: PremiumThemeName[];
  themeConfig: any;
  customFont: 'inter' | 'poppins' | 'roboto';
  setCustomFont: (font: 'inter' | 'poppins' | 'roboto') => void;
  animationsEnabled: boolean;
  setAnimationsEnabled: (enabled: boolean) => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

interface ThemeProviderProps {
  children: ReactNode;
}

export const AppThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const [themeMode, setThemeMode] = useState<PaletteMode>('light');
  const [userPreference, setUserPreference] = useState<PaletteMode | 'system'>('system');
  const [premiumTheme, setPremiumThemeState] = useState<PremiumThemeName>('default-light');
  const [customFont, setCustomFont] = useState<'inter' | 'poppins' | 'roboto'>('inter');
  const [animationsEnabled, setAnimationsEnabled] = useState(true);

  // Initialize theme from localStorage or system preference
  useEffect(() => {
    const stored = localStorage.getItem('theme_preference');
    const storedPremium = localStorage.getItem('premium_theme') as PremiumThemeName;
    const storedFont = localStorage.getItem('custom_font') as 'inter' | 'poppins' | 'roboto';
    const storedAnimations = localStorage.getItem('animations_enabled');
    
    const preference = (stored as PaletteMode | 'system') || 'system';
    
    setUserPreference(preference);
    setPremiumThemeState(storedPremium || 'default-light');
    setCustomFont(storedFont || 'inter');
    setAnimationsEnabled(storedAnimations !== 'false');
    
    if (preference === 'system') {
      const systemTheme = getSystemTheme();
      setThemeMode(systemTheme);
      if (!storedPremium) {
        setPremiumThemeState(systemTheme === 'dark' ? 'default-dark' : 'default-light');
      }
    } else {
      setThemeMode(preference);
      if (!storedPremium) {
        setPremiumThemeState(preference === 'dark' ? 'default-dark' : 'default-light');
      }
    }
  }, []);

  // Watch for system theme changes
  useEffect(() => {
    if (userPreference === 'system') {
      const cleanup = watchSystemTheme((systemMode) => {
        setThemeMode(systemMode);
      });
      
      return cleanup;
    }
  }, [userPreference]);

  // Save preferences
  useEffect(() => {
    localStorage.setItem('theme_preference', userPreference);
  }, [userPreference]);

  useEffect(() => {
    localStorage.setItem('premium_theme', premiumTheme);
  }, [premiumTheme]);

  useEffect(() => {
    localStorage.setItem('custom_font', customFont);
  }, [customFont]);

  useEffect(() => {
    localStorage.setItem('animations_enabled', animationsEnabled.toString());
  }, [animationsEnabled]);

  const handleSetMode = (mode: PaletteMode | 'system') => {
    setUserPreference(mode);
    
    if (mode === 'system') {
      setThemeMode(getSystemTheme());
    } else {
      setThemeMode(mode);
    }
  };

  const handleToggleMode = () => {
    if (userPreference === 'system') {
      // If in system mode, switch to opposite of current system theme
      const systemTheme = getSystemTheme();
      handleSetMode(systemTheme === 'dark' ? 'light' : 'dark');
    } else {
      // Toggle between light and dark
      handleSetMode(themeMode === 'dark' ? 'light' : 'dark');
    }
  };

  // Create premium theme
  const theme = createPremiumTheme(premiumTheme, customFont);
  const themeConfig = premiumThemeConfigs[premiumTheme];

  // Handle premium theme switching
  const handleSetPremiumTheme = (themeName: PremiumThemeName) => {
    setPremiumThemeState(themeName);
    
    // Update mode based on theme
    if (themeName === 'default-light' || themeName === 'glass') {
      setThemeMode('light');
      setUserPreference('light');
    } else {
      setThemeMode('dark');
      setUserPreference('dark');
    }
  };

  // Available themes
  const availableThemes = Object.keys(premiumThemeConfigs) as PremiumThemeName[];

  const contextValue: ThemeContextValue = {
    mode: themeMode,
    setMode: handleSetMode,
    toggleMode: handleToggleMode,
    isSystemMode: userPreference === 'system',
    premiumTheme,
    setPremiumTheme: handleSetPremiumTheme,
    availableThemes,
    themeConfig,
    customFont,
    setCustomFont,
    animationsEnabled,
    setAnimationsEnabled,
  };

  // Premium global styles
  const premiumGlobalStyles = (
    <GlobalStyles
      styles={{
        // Enhanced scrollbars
        '::-webkit-scrollbar': {
          width: '12px',
          height: '12px',
        },
        '::-webkit-scrollbar-track': {
          background: themeConfig.surface.secondary,
          borderRadius: '6px',
        },
        '::-webkit-scrollbar-thumb': {
          background: themeConfig.effects.gradient || themeConfig.primary,
          borderRadius: '6px',
          border: `2px solid ${themeConfig.surface.secondary}`,
          '&:hover': {
            background: themeConfig.secondary,
          },
        },
        // Premium selection styles
        '::selection': {
          background: `${themeConfig.primary}40`,
          color: themeConfig.text.primary,
        },
        // Custom CSS variables
        ':root': {
          '--premium-primary': themeConfig.primary,
          '--premium-secondary': themeConfig.secondary,
          '--premium-accent': themeConfig.accent,
          '--premium-background': themeConfig.background.default,
          '--premium-surface': themeConfig.surface.primary,
          '--premium-text': themeConfig.text.primary,
          '--premium-glow': themeConfig.effects.glowColor,
          '--premium-shadow': themeConfig.effects.shadowColor,
          '--premium-gradient': themeConfig.effects.gradient || themeConfig.primary,
          '--premium-backdrop-filter': themeConfig.effects.backdropFilter || 'none',
        },
        // Premium focus styles
        'button:focus-visible, input:focus-visible, [tabindex]:focus-visible': {
          outline: `2px solid ${themeConfig.primary}`,
          outlineOffset: '2px',
          boxShadow: `0 0 20px ${themeConfig.effects.glowColor || themeConfig.primary}40`,
        },
        // Reduced motion support
        '@media (prefers-reduced-motion: reduce)': {
          '*': {
            animationDuration: '0.01ms !important',
            animationIterationCount: '1 !important',
            transitionDuration: '0.01ms !important',
          },
        },
      }}
    />
  );

  return (
    <ThemeContext.Provider value={contextValue}>
      <MUIThemeProvider theme={theme}>
        <CssBaseline />
        {premiumGlobalStyles}
        <AnimatePresence mode="wait">
          <motion.div
            key={premiumTheme}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ 
              duration: animationsEnabled ? 0.3 : 0,
              ease: 'easeInOut'
            }}
            style={{ minHeight: '100vh' }}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </MUIThemeProvider>
    </ThemeContext.Provider>
  );
};

// Custom hook for theme access
export const useTheme = (): ThemeContextValue => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within an AppThemeProvider');
  }
  return context;
};

// Hook for theme transitions
export const useThemeTransition = () => {
  const { animationsEnabled, themeConfig } = useTheme();
  
  const getTransitionProps = (duration: 'short' | 'standard' | 'complex' = 'standard') => ({
    style: {
      transition: animationsEnabled 
        ? `all ${duration === 'short' ? 200 : duration === 'standard' ? 300 : 400}ms cubic-bezier(0.4, 0, 0.2, 1)`
        : 'none'
    }
  });
  
  const getHoverProps = () => ({
    whileHover: animationsEnabled ? {
      scale: 1.02,
      boxShadow: `0 8px 25px ${themeConfig.effects.shadowColor || 'rgba(0,0,0,0.2)'}60`
    } : {},
    whileTap: animationsEnabled ? {
      scale: 0.98
    } : {},
    transition: {
      duration: 0.2
    }
  });
  
  return {
    getTransitionProps,
    getHoverProps,
    animationsEnabled
  };
};

// Premium Theme Selector Component
export const ThemeSelector: React.FC = () => {
  const { 
    premiumTheme, 
    setPremiumTheme, 
    availableThemes, 
    customFont, 
    setCustomFont,
    animationsEnabled,
    setAnimationsEnabled
  } = useTheme();

  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      gap: '16px',
      padding: '20px',
      background: 'var(--premium-surface)',
      borderRadius: '16px',
      backdropFilter: 'var(--premium-backdrop-filter)'
    }}>
      <h3 style={{ margin: 0, color: 'var(--premium-text)' }}>Premium Themes</h3>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '8px' }}>
        {availableThemes.map((theme) => {
          const config = premiumThemeConfigs[theme];
          return (
            <button
              key={theme}
              onClick={() => setPremiumTheme(theme)}
              style={{
                padding: '12px 8px',
                border: premiumTheme === theme ? '2px solid var(--premium-primary)' : '1px solid transparent',
                borderRadius: '12px',
                background: config.background.paper,
                color: config.text.primary,
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                fontSize: '12px',
                fontWeight: 500,
                backdropFilter: config.effects.backdropFilter || 'none'
              }}
            >
              {config.displayName}
            </button>
          );
        })}
      </div>

      <div>
        <label style={{ display: 'block', marginBottom: '8px', color: 'var(--premium-text)' }}>Font Family</label>
        <select 
          value={customFont} 
          onChange={(e) => setCustomFont(e.target.value as any)}
          style={{
            padding: '8px 12px',
            borderRadius: '8px',
            border: '1px solid var(--premium-primary)',
            background: 'var(--premium-surface)',
            color: 'var(--premium-text)',
            width: '100%'
          }}
        >
          <option value="inter">Inter</option>
          <option value="poppins">Poppins</option>
          <option value="roboto">Roboto</option>
        </select>
      </div>

      <label style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--premium-text)' }}>
        <input 
          type="checkbox" 
          checked={animationsEnabled}
          onChange={(e) => setAnimationsEnabled(e.target.checked)}
        />
        Enable Animations
      </label>
    </div>
  );
};

// Premium background effects hook
export const useBackgroundEffects = () => {
  const { themeConfig, animationsEnabled } = useTheme();
  
  useEffect(() => {
    if (!animationsEnabled || !themeConfig.effects.particleColor) return;
    
    // Create particle system for cosmic and aurora themes
    const createParticles = () => {
      const canvas = document.createElement('canvas');
      canvas.id = 'premium-particles';
      canvas.style.position = 'fixed';
      canvas.style.top = '0';
      canvas.style.left = '0';
      canvas.style.width = '100%';
      canvas.style.height = '100%';
      canvas.style.pointerEvents = 'none';
      canvas.style.zIndex = '-1';
      canvas.style.opacity = '0.3';
      
      // Remove existing canvas
      const existing = document.getElementById('premium-particles');
      if (existing) existing.remove();
      
      document.body.appendChild(canvas);
      
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      
      const resizeCanvas = () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      };
      
      resizeCanvas();
      window.addEventListener('resize', resizeCanvas);
      
      // Simple particle system
      const particles: Array<{ x: number; y: number; vx: number; vy: number; size: number }> = [];
      
      for (let i = 0; i < 50; i++) {
        particles.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * 0.5,
          vy: (Math.random() - 0.5) * 0.5,
          size: Math.random() * 2 + 1
        });
      }
      
      const animate = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = themeConfig.effects.particleColor!;
        
        particles.forEach(particle => {
          particle.x += particle.vx;
          particle.y += particle.vy;
          
          if (particle.x < 0 || particle.x > canvas.width) particle.vx *= -1;
          if (particle.y < 0 || particle.y > canvas.height) particle.vy *= -1;
          
          ctx.beginPath();
          ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
          ctx.fill();
        });
        
        requestAnimationFrame(animate);
      };
      
      animate();
      
      return () => {
        window.removeEventListener('resize', resizeCanvas);
        canvas.remove();
      };
    };
    
    const cleanup = createParticles();
    return cleanup;
  }, [themeConfig.effects.particleColor, animationsEnabled]);
};

// RTL Support Hook (FRD REQ-UI-005)
export const useRTL = () => {
  const [isRTL, setIsRTL] = useState(false);

  useEffect(() => {
    // Detect RTL from document dir or language
    const htmlDir = document.documentElement.dir;
    const isRTLLanguage = ['ar', 'he', 'fa', 'ur'].includes(
      navigator.language.substring(0, 2)
    );
    
    setIsRTL(htmlDir === 'rtl' || isRTLLanguage);
  }, []);

  const setRTL = (rtl: boolean) => {
    setIsRTL(rtl);
    document.documentElement.dir = rtl ? 'rtl' : 'ltr';
  };

  return { isRTL, setRTL };
};