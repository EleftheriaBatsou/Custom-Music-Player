// Color extraction utility for album art
import ColorThief from 'colorthief';

export interface ExtractedColors {
  dominant: string;
  palette: string[];
  gradient: string;
  isDark: boolean;
}

// Convert RGB array to hex string
const rgbToHex = (rgb: [number, number, number]): string => {
  return '#' + rgb.map(x => {
    const hex = x.toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  }).join('');
};

// Calculate luminance to determine if color is dark
const getLuminance = (rgb: [number, number, number]): number => {
  const [r, g, b] = rgb.map(c => {
    c = c / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

// Create a gradient string from colors
const createGradient = (colors: string[], angle = 135): string => {
  if (colors.length < 2) {
    colors = [colors[0] || '#2196f3', '#1976d2'];
  }
  return `linear-gradient(${angle}deg, ${colors.join(', ')})`;
};

// Enhance colors for better visual appeal
const enhanceColor = (rgb: [number, number, number], enhance = 1.2): [number, number, number] => {
  return rgb.map(c => Math.min(255, Math.floor(c * enhance))) as [number, number, number];
};

// Extract colors from image URL
export const extractColorsFromImage = async (imageUrl: string): Promise<ExtractedColors> => {
  return new Promise((resolve, reject) => {
    try {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      
      img.onload = () => {
        try {
          const colorThief = new ColorThief();
          
          // Get dominant color
          const dominantRgb = colorThief.getColor(img) as [number, number, number];
          const enhancedDominant = enhanceColor(dominantRgb);
          const dominant = rgbToHex(enhancedDominant);
          
          // Get color palette (up to 6 colors)
          const paletteRgb = colorThief.getPalette(img, 6) as [number, number, number][];
          const palette = paletteRgb.map(rgb => rgbToHex(enhanceColor(rgb, 1.1)));
          
          // Create gradient from palette
          const gradient = createGradient(palette.slice(0, 3));
          
          // Determine if the dominant color is dark
          const isDark = getLuminance(dominantRgb) < 0.5;
          
          resolve({
            dominant,
            palette,
            gradient,
            isDark
          });
        } catch (error) {
          console.error('Error extracting colors:', error);
          // Return default colors on error
          resolve({
            dominant: '#2196f3',
            palette: ['#2196f3', '#1976d2', '#1565c0'],
            gradient: 'linear-gradient(135deg, #2196f3, #1976d2)',
            isDark: true
          });
        }
      };
      
      img.onerror = () => {
        // Return default colors on image load error
        resolve({
          dominant: '#2196f3',
          palette: ['#2196f3', '#1976d2', '#1565c0'],
          gradient: 'linear-gradient(135deg, #2196f3, #1976d2)',
          isDark: true
        });
      };
      
      img.src = imageUrl;
    } catch (error) {
      console.error('Error setting up color extraction:', error);
      // Return default colors on setup error
      resolve({
        dominant: '#2196f3',
        palette: ['#2196f3', '#1976d2', '#1565c0'],
        gradient: 'linear-gradient(135deg, #2196f3, #1976d2)',
        isDark: true
      });
    }
  });
};

// Cache for extracted colors to avoid re-processing
const colorCache = new Map<string, ExtractedColors>();

export const extractColorsWithCache = async (imageUrl: string): Promise<ExtractedColors> => {
  if (colorCache.has(imageUrl)) {
    return colorCache.get(imageUrl)!;
  }
  
  const colors = await extractColorsFromImage(imageUrl);
  colorCache.set(imageUrl, colors);
  return colors;
};

// Generate ambient lighting colors based on extracted palette
export const generateAmbientColors = (palette: string[]): string[] => {
  return palette.map(color => {
    // Convert hex to RGB
    const hex = color.replace('#', '');
    const r = parseInt(hex.substr(0, 2), 16);
    const g = parseInt(hex.substr(2, 2), 16);
    const b = parseInt(hex.substr(4, 2), 16);
    
    // Create softer, more ambient version
    const ambientR = Math.min(255, r + 30);
    const ambientG = Math.min(255, g + 30);
    const ambientB = Math.min(255, b + 30);
    
    return `rgba(${ambientR}, ${ambientG}, ${ambientB}, 0.3)`;
  });
};

// Create complementary color for better contrast
export const getComplementaryColor = (hexColor: string): string => {
  const hex = hexColor.replace('#', '');
  const r = parseInt(hex.substr(0, 2), 16);
  const g = parseInt(hex.substr(2, 2), 16);
  const b = parseInt(hex.substr(4, 2), 16);
  
  // Calculate complementary
  const compR = 255 - r;
  const compG = 255 - g;
  const compB = 255 - b;
  
  return rgbToHex([compR, compG, compB]);
};

// Generate triadic color scheme
export const getTriadicColors = (hexColor: string): [string, string, string] => {
  const hex = hexColor.replace('#', '');
  let r = parseInt(hex.substr(0, 2), 16);
  let g = parseInt(hex.substr(2, 2), 16);
  let b = parseInt(hex.substr(4, 2), 16);
  
  // Convert to HSL for easier manipulation
  r /= 255;
  g /= 255;
  b /= 255;
  
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h: number, s: number, l = (max + min) / 2;
  
  if (max === min) {
    h = s = 0;
  } else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
      default: h = 0;
    }
    h /= 6;
  }
  
  // Generate triadic colors (120° apart)
  const h1 = (h + 1/3) % 1;
  const h2 = (h + 2/3) % 1;
  
  const hslToHex = (h: number, s: number, l: number): string => {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1/6) return p + (q - p) * 6 * t;
      if (t < 1/2) return q;
      if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
      return p;
    };
    
    let r: number, g: number, b: number;
    
    if (s === 0) {
      r = g = b = l;
    } else {
      const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
      const p = 2 * l - q;
      r = hue2rgb(p, q, h + 1/3);
      g = hue2rgb(p, q, h);
      b = hue2rgb(p, q, h - 1/3);
    }
    
    return rgbToHex([
      Math.round(r * 255),
      Math.round(g * 255),
      Math.round(b * 255)
    ]);
  };
  
  return [
    hexColor,
    hslToHex(h1, s, l),
    hslToHex(h2, s, l)
  ];
};