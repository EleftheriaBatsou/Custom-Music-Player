import React, { useState, useRef, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  useTheme,
  alpha,
  Chip,
  IconButton,
  Stack,
} from '@mui/material';
import {
  PlayArrow as PlayIcon,
  Explore as ExploreIcon,
  TrendingUp as TrendingIcon,
  MusicNote as MusicIcon,
} from '@mui/icons-material';
import { motion, useMotionValue, useTransform } from 'framer-motion';

interface Genre {
  id: string;
  name: string;
  description: string;
  popularity: number; // 0-100
  trackCount: number;
  color: string;
  gradient: [string, string];
  artistCount: number;
  topArtists: string[];
  mood: string[];
  decade: string;
}

interface GenreExplorer3DProps {
  genres: Genre[];
  onGenreSelect?: (genre: Genre) => void;
  onPlayGenre?: (genre: Genre) => void;
  currentSelectedGenre?: string;
}

const generateGenreGradients = (genreName: string): [string, string] => {
  const gradients: Record<string, [string, string]> = {
    rock: ['#FF6B6B', '#4ECDC4'],
    pop: ['#FFE066', '#FF6B9D'],
    electronic: ['#4FACFE', '#00F2FE'],
    jazz: ['#667eea', '#764ba2'],
    classical: ['#f093fb', '#f5576c'],
    hiphop: ['#ffecd2', '#fcb69f'],
    country: ['#fdbb2d', '#22c1c3'],
    reggae: ['#FA709A', '#FEE140'],
    blues: ['#667db6', '#0082c8'],
    folk: ['#92FE9D', '#00C9FF'],
    metal: ['#434343', '#000000'],
    indie: ['#FA8BFF', '#2BD2FF'],
    funk: ['#FDBB2D', '#22C1C3'],
    soul: ['#FF8A80', '#EA80FC'],
    ambient: ['#A8EDEA', '#FED6E3'],
  };
  
  const key = genreName.toLowerCase();
  return gradients[key] || gradients.pop;
};

const Genre3DCard: React.FC<{
  genre: Genre;
  index: number;
  isSelected: boolean;
  onSelect: () => void;
  onPlay: () => void;
}> = ({ genre, index, isSelected, onSelect, onPlay }) => {
  const theme = useTheme();
  const [isHovered, setIsHovered] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useTransform(y, [-300, 300], [15, -15]);
  const rotateY = useTransform(x, [-300, 300], [-15, 15]);
  
  const [startColor, endColor] = genre.gradient;

  useEffect(() => {
    if (!cardRef.current) return;
    
    const handleMouseMove = (event: MouseEvent) => {
      if (!cardRef.current) return;
      const rect = cardRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      x.set(event.clientX - centerX);
      y.set(event.clientY - centerY);
    };
    
    const handleMouseLeave = () => {
      x.set(0);
      y.set(0);
    };
    
    if (isHovered) {
      document.addEventListener('mousemove', handleMouseMove);
      cardRef.current.addEventListener('mouseleave', handleMouseLeave);
    }
    
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      if (cardRef.current) {
        cardRef.current.removeEventListener('mouseleave', handleMouseLeave);
      }
    };
  }, [isHovered, x, y]);

  return (
    <motion.div
      ref={cardRef}
      style={{
        rotateX,
        rotateY,
        transformStyle: 'preserve-3d',
      }}
      initial={{ opacity: 0, scale: 0.8, z: -100 }}
      animate={{ 
        opacity: 1, 
        scale: isSelected ? 1.1 : 1, 
        z: isSelected ? 50 : 0,
      }}
      transition={{ 
        delay: index * 0.1,
        duration: 0.5,
        type: "spring",
        stiffness: 100,
      }}
      whileHover={{ 
        scale: isSelected ? 1.15 : 1.05,
        z: 30,
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Card
        onClick={onSelect}
        sx={{
          width: 280,
          height: 360,
          cursor: 'pointer',
          borderRadius: 6,
          background: `linear-gradient(135deg, ${startColor}, ${endColor})`,
          color: 'white',
          position: 'relative',
          overflow: 'hidden',
          boxShadow: isSelected
            ? `0 25px 50px ${alpha(startColor, 0.4)}, 0 0 50px ${alpha(endColor, 0.3)}`
            : `0 15px 30px ${alpha(startColor, 0.3)}`,
          border: isSelected ? `2px solid ${alpha('#fff', 0.5)}` : 'none',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          transformStyle: 'preserve-3d',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: `linear-gradient(45deg, 
              ${alpha('#fff', 0.1)}, 
              transparent, 
              ${alpha('#000', 0.1)}
            )`,
            zIndex: 1,
          },
          '&::after': {
            content: '""',
            position: 'absolute',
            top: '10px',
            left: '10px',
            right: '10px',
            bottom: '10px',
            border: `1px solid ${alpha('#fff', 0.2)}`,
            borderRadius: 4,
            pointerEvents: 'none',
            zIndex: 2,
          },
        }}
      >
        {/* Background Pattern */}
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            opacity: 0.1,
            backgroundImage: `
              radial-gradient(circle at 20% 20%, white 2px, transparent 2px),
              radial-gradient(circle at 80% 80%, white 1px, transparent 1px),
              radial-gradient(circle at 40% 60%, white 1px, transparent 1px)
            `,
            backgroundSize: '60px 60px, 40px 40px, 80px 80px',
            animation: isHovered ? 'float 6s ease-in-out infinite' : 'none',
          }}
        />

        {/* Popularity Badge */}
        <Chip
          icon={<TrendingIcon />}
          label={`${genre.popularity}% popular`}
          size="small"
          sx={{
            position: 'absolute',
            top: 16,
            right: 16,
            bgcolor: alpha('#fff', 0.2),
            color: 'white',
            fontWeight: 'bold',
            zIndex: 3,
            backdropFilter: 'blur(10px)',
          }}
        />

        <CardContent
          sx={{
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            p: 3,
            position: 'relative',
            zIndex: 3,
          }}
        >
          <Box>
            {/* Genre Icon */}
            <Box
              sx={{
                width: 80,
                height: 80,
                borderRadius: '50%',
                bgcolor: alpha('#fff', 0.2),
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mb: 3,
                backdropFilter: 'blur(10px)',
                border: `2px solid ${alpha('#fff', 0.3)}`,
              }}
            >
              <MusicIcon sx={{ fontSize: 40 }} />
            </Box>

            <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 2 }}>
              {genre.name}
            </Typography>

            <Typography
              variant="body1"
              sx={{
                mb: 3,
                opacity: 0.9,
                lineHeight: 1.5,
                overflow: 'hidden',
                display: '-webkit-box',
                WebkitLineClamp: 3,
                WebkitBoxOrient: 'vertical',
              }}
            >
              {genre.description}
            </Typography>

            {/* Mood Tags */}
            <Stack direction="row" spacing={1} sx={{ mb: 3, flexWrap: 'wrap', gap: 1 }}>
              {genre.mood.slice(0, 2).map((mood) => (
                <Chip
                  key={mood}
                  label={mood}
                  size="small"
                  sx={{
                    bgcolor: alpha('#fff', 0.2),
                    color: 'white',
                    fontWeight: 'medium',
                    fontSize: '0.75rem',
                  }}
                />
              ))}
            </Stack>
          </Box>

          <Box>
            {/* Stats */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                  {genre.trackCount.toLocaleString()}
                </Typography>
                <Typography variant="caption" sx={{ opacity: 0.8 }}>
                  Tracks
                </Typography>
              </Box>
              
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                  {genre.artistCount}
                </Typography>
                <Typography variant="caption" sx={{ opacity: 0.8 }}>
                  Artists
                </Typography>
              </Box>
              
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                  {genre.decade}
                </Typography>
                <Typography variant="caption" sx={{ opacity: 0.8 }}>
                  Era
                </Typography>
              </Box>
            </Box>

            {/* Play Button */}
            <Box sx={{ display: 'flex', justifyContent: 'center' }}>
              <IconButton
                onClick={(e) => {
                  e.stopPropagation();
                  onPlay();
                }}
                sx={{
                  bgcolor: alpha('#fff', 0.2),
                  color: 'white',
                  width: 56,
                  height: 56,
                  backdropFilter: 'blur(10px)',
                  border: `2px solid ${alpha('#fff', 0.3)}`,
                  '&:hover': {
                    bgcolor: alpha('#fff', 0.3),
                    transform: 'scale(1.1)',
                  },
                  transition: 'all 0.2s ease',
                }}
              >
                <PlayIcon sx={{ fontSize: 28 }} />
              </IconButton>
            </Box>
          </Box>
        </CardContent>

        {/* Glow effect */}
        <Box
          sx={{
            position: 'absolute',
            top: -2,
            left: -2,
            right: -2,
            bottom: -2,
            background: `linear-gradient(45deg, ${startColor}, ${endColor})`,
            borderRadius: 6,
            opacity: isHovered ? 0.3 : 0,
            filter: 'blur(10px)',
            zIndex: -1,
            transition: 'opacity 0.3s ease',
          }}
        />
      </Card>
    </motion.div>
  );
};

export const GenreExplorer3D: React.FC<GenreExplorer3DProps> = ({
  genres,
  onGenreSelect = () => {},
  onPlayGenre = () => {},
  currentSelectedGenre,
}) => {
  const theme = useTheme();

  // Generate sample genres if none provided
  const sampleGenres: Genre[] = [
    {
      id: 'rock',
      name: 'Rock',
      description: 'Raw energy and powerful guitar riffs that define generations',
      popularity: 85,
      trackCount: 15420,
      color: '#FF6B6B',
      gradient: generateGenreGradients('rock'),
      artistCount: 2341,
      topArtists: ['The Beatles', 'Led Zeppelin', 'Queen'],
      mood: ['energetic', 'rebellious'],
      decade: '1960s+',
    },
    {
      id: 'electronic',
      name: 'Electronic',
      description: 'Digital soundscapes and synthesized beats for the future',
      popularity: 92,
      trackCount: 23100,
      color: '#4FACFE',
      gradient: generateGenreGradients('electronic'),
      artistCount: 1890,
      topArtists: ['Daft Punk', 'Deadmau5', 'Calvin Harris'],
      mood: ['futuristic', 'danceable'],
      decade: '1980s+',
    },
    {
      id: 'jazz',
      name: 'Jazz',
      description: 'Sophisticated improvisation and timeless musical conversations',
      popularity: 68,
      trackCount: 8900,
      color: '#667eea',
      gradient: generateGenreGradients('jazz'),
      artistCount: 1234,
      topArtists: ['Miles Davis', 'John Coltrane', 'Bill Evans'],
      mood: ['sophisticated', 'smooth'],
      decade: '1920s+',
    },
    {
      id: 'pop',
      name: 'Pop',
      description: 'Catchy melodies and universal appeal that tops the charts',
      popularity: 96,
      trackCount: 45600,
      color: '#FFE066',
      gradient: generateGenreGradients('pop'),
      artistCount: 3456,
      topArtists: ['Taylor Swift', 'Ed Sheeran', 'Ariana Grande'],
      mood: ['upbeat', 'mainstream'],
      decade: '1950s+',
    },
    {
      id: 'hiphop',
      name: 'Hip Hop',
      description: 'Rhythmic poetry and cultural expression through beats',
      popularity: 88,
      trackCount: 32400,
      color: '#ffecd2',
      gradient: generateGenreGradients('hiphop'),
      artistCount: 2789,
      topArtists: ['Kendrick Lamar', 'Drake', 'Jay-Z'],
      mood: ['rhythmic', 'urban'],
      decade: '1970s+',
    },
    {
      id: 'indie',
      name: 'Indie',
      description: 'Independent creativity and authentic artistic expression',
      popularity: 74,
      trackCount: 18900,
      color: '#FA8BFF',
      gradient: generateGenreGradients('indie'),
      artistCount: 1567,
      topArtists: ['Arctic Monkeys', 'Tame Impala', 'The Strokes'],
      mood: ['authentic', 'creative'],
      decade: '1980s+',
    },
  ];

  const displayGenres = genres.length > 0 ? genres : sampleGenres;

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ mb: 4, textAlign: 'center' }}>
        <Typography
          variant="h4"
          sx={{
            fontWeight: 'bold',
            mb: 2,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 2,
          }}
        >
          <ExploreIcon sx={{ fontSize: 40, color: theme.palette.primary.main }} />
          Explore Genres in 3D
        </Typography>
        <Typography
          variant="body1"
          sx={{
            color: theme.palette.text.secondary,
            maxWidth: 600,
            mx: 'auto',
          }}
        >
          Dive into different musical worlds. Hover and click to explore the depth of each genre.
        </Typography>
      </Box>

      {/* 3D Genre Grid */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: 4,
          perspective: '1000px',
          transformStyle: 'preserve-3d',
          justifyItems: 'center',
        }}
      >
        {displayGenres.map((genre, index) => (
          <Genre3DCard
            key={genre.id}
            genre={genre}
            index={index}
            isSelected={currentSelectedGenre === genre.id}
            onSelect={() => onGenreSelect(genre)}
            onPlay={() => onPlayGenre(genre)}
          />
        ))}
      </Box>

      <style jsx global>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          33% { transform: translateY(-10px) rotate(1deg); }
          66% { transform: translateY(-5px) rotate(-1deg); }
        }
      `}</style>
    </Box>
  );
};