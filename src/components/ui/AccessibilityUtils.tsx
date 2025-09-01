// Accessibility Utilities - FRD REQ-UI-004 (WCAG 2.1 AA)
import React, { ReactNode, useEffect, useRef } from 'react';
import { styled } from '@mui/material/styles';
import { Box } from '@mui/material';

// Screen reader only text (for assistive technologies)
export const ScreenReaderOnly = styled('span')({
  position: 'absolute',
  width: '1px',
  height: '1px',
  padding: 0,
  margin: '-1px',
  overflow: 'hidden',
  clip: 'rect(0, 0, 0, 0)',
  whiteSpace: 'nowrap',
  border: 0,
});

// Skip navigation link for keyboard users
interface SkipLinkProps {
  href: string;
  children: ReactNode;
}

export const SkipLink: React.FC<SkipLinkProps> = ({ href, children }) => {
  return (
    <Box
      component="a"
      href={href}
      sx={{
        position: 'absolute',
        top: '-100px',
        left: '8px',
        background: 'primary.main',
        color: 'primary.contrastText',
        padding: '8px 16px',
        borderRadius: '4px',
        textDecoration: 'none',
        zIndex: 9999,
        '&:focus': {
          top: '8px',
        },
      }}
    >
      {children}
    </Box>
  );
};

// Focus trap for modals and dialogs
interface FocusTrapProps {
  children: ReactNode;
  isActive: boolean;
}

export const FocusTrap: React.FC<FocusTrapProps> = ({ children, isActive }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const firstFocusableRef = useRef<HTMLElement | null>(null);
  const lastFocusableRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isActive || !containerRef.current) return;

    const container = containerRef.current;
    const focusableElements = container.querySelectorAll(
      'a[href], button, textarea, input[type="text"], input[type="radio"], input[type="checkbox"], select, [tabindex]:not([tabindex="-1"])'
    );

    if (focusableElements.length === 0) return;

    firstFocusableRef.current = focusableElements[0] as HTMLElement;
    lastFocusableRef.current = focusableElements[focusableElements.length - 1] as HTMLElement;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Tab') {
        if (e.shiftKey) {
          // Shift + Tab (backward)
          if (document.activeElement === firstFocusableRef.current) {
            e.preventDefault();
            lastFocusableRef.current?.focus();
          }
        } else {
          // Tab (forward)
          if (document.activeElement === lastFocusableRef.current) {
            e.preventDefault();
            firstFocusableRef.current?.focus();
          }
        }
      }
    };

    container.addEventListener('keydown', handleKeyDown);
    
    // Focus first element when trap becomes active
    firstFocusableRef.current?.focus();

    return () => {
      container.removeEventListener('keydown', handleKeyDown);
    };
  }, [isActive]);

  return (
    <div ref={containerRef} tabIndex={-1}>
      {children}
    </div>
  );
};

// Announcement component for dynamic content changes
interface LiveRegionProps {
  children: ReactNode;
  politeness?: 'polite' | 'assertive';
  atomic?: boolean;
}

export const LiveRegion: React.FC<LiveRegionProps> = ({
  children,
  politeness = 'polite',
  atomic = false,
}) => {
  return (
    <div
      aria-live={politeness}
      aria-atomic={atomic}
      style={{
        position: 'absolute',
        width: '1px',
        height: '1px',
        overflow: 'hidden',
        clip: 'rect(0, 0, 0, 0)',
      }}
    >
      {children}
    </div>
  );
};

// Progress announcer for media loading
interface ProgressAnnouncerProps {
  progress: number;
  label: string;
}

export const ProgressAnnouncer: React.FC<ProgressAnnouncerProps> = ({
  progress,
  label,
}) => {
  const [lastAnnounced, setLastAnnounced] = React.useState(0);
  const announcementRef = useRef<string>('');

  useEffect(() => {
    // Announce progress at 25%, 50%, 75%, and 100%
    const milestones = [25, 50, 75, 100];
    const currentMilestone = milestones.find(m => progress >= m && lastAnnounced < m);
    
    if (currentMilestone) {
      announcementRef.current = `${label} ${currentMilestone}% complete`;
      setLastAnnounced(currentMilestone);
    }
  }, [progress, label, lastAnnounced]);

  return (
    <LiveRegion politeness="polite">
      {announcementRef.current}
    </LiveRegion>
  );
};

// High contrast mode detection
export const useHighContrastMode = () => {
  const [isHighContrast, setIsHighContrast] = React.useState(false);

  useEffect(() => {
    const checkHighContrast = () => {
      // Check for Windows high contrast mode
      const isHighContrastWindows = window.matchMedia('(prefers-contrast: high)').matches;
      
      // Check for forced colors (Windows high contrast)
      const isForcedColors = window.matchMedia('(forced-colors: active)').matches;
      
      setIsHighContrast(isHighContrastWindows || isForcedColors);
    };

    checkHighContrast();

    // Listen for changes
    const contrastQuery = window.matchMedia('(prefers-contrast: high)');
    const colorsQuery = window.matchMedia('(forced-colors: active)');

    const handler = () => checkHighContrast();
    
    contrastQuery.addEventListener('change', handler);
    colorsQuery.addEventListener('change', handler);

    return () => {
      contrastQuery.removeEventListener('change', handler);
      colorsQuery.removeEventListener('change', handler);
    };
  }, []);

  return isHighContrast;
};

// Reduced motion detection
export const useReducedMotion = () => {
  const [prefersReducedMotion, setPrefersReducedMotion] = React.useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);

    const handler = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
    };

    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  return prefersReducedMotion;
};

// Focus management utilities
export const useFocusManagement = () => {
  const setFocusToElement = (selector: string) => {
    const element = document.querySelector(selector) as HTMLElement;
    if (element) {
      element.focus();
    }
  };

  const setFocusToFirstError = () => {
    const errorElement = document.querySelector('[aria-invalid="true"]') as HTMLElement;
    if (errorElement) {
      errorElement.focus();
    }
  };

  const setFocusToMain = () => {
    setFocusToElement('main, [role="main"], #main-content');
  };

  const announceToScreenReader = (message: string, priority: 'polite' | 'assertive' = 'polite') => {
    const announcer = document.createElement('div');
    announcer.setAttribute('aria-live', priority);
    announcer.setAttribute('aria-atomic', 'true');
    announcer.className = 'sr-only';
    announcer.textContent = message;
    
    document.body.appendChild(announcer);
    
    setTimeout(() => {
      document.body.removeChild(announcer);
    }, 1000);
  };

  return {
    setFocusToElement,
    setFocusToFirstError,
    setFocusToMain,
    announceToScreenReader,
  };
};

// Keyboard navigation utilities
export const useKeyboardNavigation = () => {
  const handleGridNavigation = (
    event: React.KeyboardEvent,
    gridSize: { rows: number; columns: number },
    currentIndex: number,
    onNavigate: (newIndex: number) => void
  ) => {
    const { rows, columns } = gridSize;
    const currentRow = Math.floor(currentIndex / columns);
    const currentCol = currentIndex % columns;

    switch (event.key) {
      case 'ArrowUp':
        if (currentRow > 0) {
          event.preventDefault();
          onNavigate((currentRow - 1) * columns + currentCol);
        }
        break;
      case 'ArrowDown':
        if (currentRow < rows - 1) {
          event.preventDefault();
          onNavigate((currentRow + 1) * columns + currentCol);
        }
        break;
      case 'ArrowLeft':
        if (currentCol > 0) {
          event.preventDefault();
          onNavigate(currentIndex - 1);
        }
        break;
      case 'ArrowRight':
        if (currentCol < columns - 1 && currentIndex < rows * columns - 1) {
          event.preventDefault();
          onNavigate(currentIndex + 1);
        }
        break;
      case 'Home':
        event.preventDefault();
        onNavigate(currentRow * columns); // First item in current row
        break;
      case 'End':
        event.preventDefault();
        onNavigate(Math.min((currentRow + 1) * columns - 1, rows * columns - 1)); // Last item in current row
        break;
    }
  };

  const handleListNavigation = (
    event: React.KeyboardEvent,
    itemCount: number,
    currentIndex: number,
    onNavigate: (newIndex: number) => void
  ) => {
    switch (event.key) {
      case 'ArrowUp':
        event.preventDefault();
        onNavigate(currentIndex > 0 ? currentIndex - 1 : itemCount - 1);
        break;
      case 'ArrowDown':
        event.preventDefault();
        onNavigate(currentIndex < itemCount - 1 ? currentIndex + 1 : 0);
        break;
      case 'Home':
        event.preventDefault();
        onNavigate(0);
        break;
      case 'End':
        event.preventDefault();
        onNavigate(itemCount - 1);
        break;
    }
  };

  return {
    handleGridNavigation,
    handleListNavigation,
  };
};