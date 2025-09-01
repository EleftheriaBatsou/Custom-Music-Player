// Lazy Loading Premium Features - Performance Optimization
import React, { Suspense, lazy, memo } from 'react';
import { Box, Skeleton } from '@mui/material';
import { useAppSelector } from '../../store';
import { LoadingState } from '../animations/VisualFeedback';

// Lazy load premium components
const AudioVisualizer = lazy(() => import('../player/AudioVisualizer').then(module => ({ default: module.AudioVisualizer })));
const AdvancedEqualizer = lazy(() => import('./AdvancedEqualizer').then(module => ({ default: module.AdvancedEqualizer })));
const PremiumThemeCustomizer = lazy(() => import('./PremiumThemeCustomizer').then(module => ({ default: module.PremiumThemeCustomizer })));
const OnboardingFlow = lazy(() => import('./OnboardingFlow').then(module => ({ default: module.OnboardingFlow })));
const WhatsNewModal = lazy(() => import('./WhatsNewModal').then(module => ({ default: module.WhatsNewModal })));
const FeatureTooltips = lazy(() => import('./FeatureTooltips').then(module => ({ default: module.FeatureTooltips })));

// Loading fallback for premium features
const PremiumFeatureLoader: React.FC<{ type: 'visualizer' | 'equalizer' | 'theme' | 'modal' }> = memo(({ type }) => {
  const getSkeletonContent = () => {
    switch (type) {
      case 'visualizer':
        return (
          <Box sx={{ width: '100%', height: 60, display: 'flex', gap: 1, alignItems: 'end', p: 1 }}>
            {Array.from({ length: 16 }).map((_, i) => (
              <Skeleton key={i} variant="rectangular" width={8} height={Math.random() * 40 + 10} />
            ))}
          </Box>
        );
      case 'equalizer':
        return (
          <Box sx={{ width: 300, height: 200, p: 2 }}>
            <Skeleton variant="text" width="60%" height={32} sx={{ mb: 2 }} />
            <Box sx={{ display: 'flex', gap: 1, justifyContent: 'space-between' }}>
              {Array.from({ length: 10 }).map((_, i) => (
                <Skeleton key={i} variant="rectangular" width={20} height={120} />
              ))}
            </Box>
          </Box>
        );
      case 'theme':
        return <LoadingState type="playlist" count={1} />;
      case 'modal':
        return (
          <Box sx={{ width: 400, height: 300, p: 3 }}>
            <Skeleton variant="text" width="70%" height={40} sx={{ mb: 2 }} />
            <Skeleton variant="rectangular" width="100%" height={150} sx={{ mb: 2 }} />
            <Skeleton variant="text" width="100%" />
            <Skeleton variant="text" width="80%" />
          </Box>
        );
      default:
        return <Skeleton variant="rectangular" width="100%" height={200} />;
    }
  };

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(0,0,0,0.05)',
        borderRadius: 1,
      }}
    >
      {getSkeletonContent()}
    </Box>
  );
});

PremiumFeatureLoader.displayName = 'PremiumFeatureLoader';

// HOC for premium feature gating
interface WithPremiumGateProps {
  featureKey: keyof {
    audioVisualizer: boolean;
    advancedEqualizer: boolean;
    highQualityAudio: boolean;
    customThemes: boolean;
    gestureControls: boolean;
    keyboardShortcuts: boolean;
    offlineMode: boolean;
    crossfade: boolean;
    gaplessPlayback: boolean;
    speedControl: boolean;
  };
  fallback?: React.ReactNode;
  showUpgradePrompt?: boolean;
}

export const withPremiumGate = <P extends object>(
  Component: React.ComponentType<P>,
  feature: WithPremiumGateProps['featureKey']
) => {
  const PremiumGatedComponent: React.FC<P & WithPremiumGateProps> = memo((props) => {
    const { premium } = useAppSelector(state => state.settings);
    const isFeatureEnabled = premium.featuresEnabled[feature as keyof typeof premium.featuresEnabled];
    const isPremium = premium.subscriptionType !== 'free';

    if (!isFeatureEnabled || !isPremium) {
      return props.fallback ? (
        <>{props.fallback}</>
      ) : (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: 200,
            backgroundColor: 'rgba(0,0,0,0.05)',
            borderRadius: 1,
            color: 'text.secondary',
            flexDirection: 'column',
            gap: 1,
          }}
        >
          <Box>Premium Feature</Box>
          {props.showUpgradePrompt && (
            <Box sx={{ fontSize: 12 }}>
              Upgrade to access this feature
            </Box>
          )}
        </Box>
      );
    }

    return <Component {...props} />;
  });

  PremiumGatedComponent.displayName = `PremiumGated(${Component.displayName || Component.name})`;
  return PremiumGatedComponent;
};

// Lazy premium audio visualizer
interface LazyAudioVisualizerProps {
  isPlaying: boolean;
  height?: number;
  audioElement?: HTMLAudioElement;
}

export const LazyAudioVisualizer: React.FC<LazyAudioVisualizerProps> = memo((props) => {
  const { premium } = useAppSelector(state => state.settings);
  
  if (!premium.featuresEnabled.audioVisualizer) {
    return <PremiumFeatureLoader type="visualizer" />;
  }

  return (
    <Suspense fallback={<PremiumFeatureLoader type="visualizer" />}>
      <AudioVisualizer {...props} />
    </Suspense>
  );
});

LazyAudioVisualizer.displayName = 'LazyAudioVisualizer';

// Lazy advanced equalizer
interface LazyAdvancedEqualizerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LazyAdvancedEqualizer: React.FC<LazyAdvancedEqualizerProps> = memo((props) => {
  const { premium } = useAppSelector(state => state.settings);
  
  if (!premium.featuresEnabled.advancedEqualizer) {
    return null;
  }

  return (
    <Suspense fallback={<PremiumFeatureLoader type="equalizer" />}>
      <AdvancedEqualizer {...props} />
    </Suspense>
  );
});

LazyAdvancedEqualizer.displayName = 'LazyAdvancedEqualizer';

// Lazy theme customizer
interface LazyPremiumThemeCustomizerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LazyPremiumThemeCustomizer: React.FC<LazyPremiumThemeCustomizerProps> = memo((props) => {
  const { premium } = useAppSelector(state => state.settings);
  
  if (!premium.featuresEnabled.customThemes) {
    return null;
  }

  return (
    <Suspense fallback={<PremiumFeatureLoader type="theme" />}>
      <PremiumThemeCustomizer {...props} />
    </Suspense>
  );
});

LazyPremiumThemeCustomizer.displayName = 'LazyPremiumThemeCustomizer';

// Lazy onboarding flow
interface LazyOnboardingFlowProps {
  isOpen: boolean;
  onComplete: () => void;
}

export const LazyOnboardingFlow: React.FC<LazyOnboardingFlowProps> = memo((props) => {
  const { premium } = useAppSelector(state => state.settings);
  
  if (premium.onboardingCompleted) {
    return null;
  }

  return (
    <Suspense fallback={<PremiumFeatureLoader type="modal" />}>
      <OnboardingFlow {...props} />
    </Suspense>
  );
});

LazyOnboardingFlow.displayName = 'LazyOnboardingFlow';

// Lazy what's new modal
interface LazyWhatsNewModalProps {
  isOpen: boolean;
  onClose: () => void;
  version: string;
}

export const LazyWhatsNewModal: React.FC<LazyWhatsNewModalProps> = memo((props) => {
  return (
    <Suspense fallback={<PremiumFeatureLoader type="modal" />}>
      <WhatsNewModal {...props} />
    </Suspense>
  );
});

LazyWhatsNewModal.displayName = 'LazyWhatsNewModal';

// Lazy feature tooltips
export const LazyFeatureTooltips: React.FC = memo(() => {
  const { premium } = useAppSelector(state => state.settings);
  
  if (premium.onboardingCompleted) {
    return null;
  }

  return (
    <Suspense fallback={null}>
      <FeatureTooltips />
    </Suspense>
  );
});

LazyFeatureTooltips.displayName = 'LazyFeatureTooltips';

// Image lazy loading with blur-up effect
interface LazyImageProps {
  src: string;
  alt: string;
  className?: string;
  style?: React.CSSProperties;
  onLoad?: () => void;
}

export const LazyImage: React.FC<LazyImageProps> = memo(({ src, alt, className, style, onLoad }) => {
  const [isLoaded, setIsLoaded] = React.useState(false);
  const [isInView, setIsInView] = React.useState(false);
  const imgRef = React.useRef<HTMLImageElement>(null);

  React.useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.1, rootMargin: '50px' }
    );

    if (imgRef.current) {
      observer.observe(imgRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const handleLoad = React.useCallback(() => {
    setIsLoaded(true);
    onLoad?.();
  }, [onLoad]);

  return (
    <Box
      ref={imgRef}
      className={className}
      style={style}
      sx={{
        position: 'relative',
        overflow: 'hidden',
        backgroundColor: 'grey.100',
        ...style,
      }}
    >
      {!isLoaded && (
        <Skeleton
          variant="rectangular"
          width="100%"
          height="100%"
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            zIndex: 1,
          }}
        />
      )}
      
      {isInView && (
        <img
          src={src}
          alt={alt}
          onLoad={handleLoad}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transition: 'opacity 0.3s ease',
            opacity: isLoaded ? 1 : 0,
          }}
        />
      )}
    </Box>
  );
});

LazyImage.displayName = 'LazyImage';