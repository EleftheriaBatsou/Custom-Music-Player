import React, { useState, useMemo } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  useTheme,
  alpha,
  Grid,
  Chip,
  Avatar,
  Stack,
  LinearProgress,
  CircularProgress,
} from '@mui/material';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  AreaChart,
  Area,
  LineChart,
  Line,
  Legend,
} from 'recharts';
import {
  TrendingUp as TrendingIcon,
  MusicNote as MusicIcon,
  Schedule as TimeIcon,
  Favorite as LikeIcon,
  Person as ArtistIcon,
  Album as AlbumIcon,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import type { Track, Artist } from '../../types';

interface ListeningStats {
  totalMinutes: number;
  totalTracks: number;
  totalArtists: number;
  totalGenres: number;
  averageSessionLength: number;
  topGenres: { genre: string; count: number; percentage: number }[];
  topArtists: { artist: Artist; playCount: number; minutes: number }[];
  listeningByHour: { hour: number; count: number }[];
  listeningByDay: { day: string; count: number }[];
  monthlyTrends: { month: string; minutes: number }[];
}

interface MusicTasteProfileProps {
  stats: ListeningStats;
}

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
  color: string;
  trend?: number;
}

const StatCard: React.FC<StatCardProps> = ({ 
  title, 
  value, 
  subtitle, 
  icon, 
  color, 
  trend 
}) => {
  const theme = useTheme();
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
    >
      <Card
        sx={{
          height: '100%',
          background: `linear-gradient(135deg, 
            ${alpha(theme.palette.background.paper, 0.9)}, 
            ${alpha(theme.palette.background.paper, 0.95)}
          )`,
          backdropFilter: 'blur(20px)',
          border: `1px solid ${alpha(color, 0.2)}`,
          borderRadius: 4,
          transition: 'all 0.3s ease',
          '&:hover': {
            boxShadow: `0 12px 24px ${alpha(color, 0.15)}`,
            border: `1px solid ${alpha(color, 0.3)}`,
          },
        }}
      >
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 2 }}>
            <Box
              sx={{
                p: 2,
                borderRadius: 3,
                bgcolor: alpha(color, 0.1),
                color,
              }}
            >
              {icon}
            </Box>
            
            {trend !== undefined && (
              <Chip
                label={`${trend > 0 ? '+' : ''}${trend}%`}
                size="small"
                sx={{
                  bgcolor: trend > 0 ? alpha(theme.palette.success.main, 0.1) : alpha(theme.palette.error.main, 0.1),
                  color: trend > 0 ? theme.palette.success.main : theme.palette.error.main,
                  fontWeight: 'bold',
                }}
              />
            )}
          </Box>
          
          <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 1, color }}>
            {value}
          </Typography>
          
          <Typography variant="body1" sx={{ fontWeight: 'medium', mb: 0.5 }}>
            {title}
          </Typography>
          
          {subtitle && (
            <Typography variant="body2" sx={{ color: theme.palette.text.secondary }}>
              {subtitle}
            </Typography>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
};

const GenreDistributionChart: React.FC<{ data: { genre: string; count: number; percentage: number }[] }> = ({ data }) => {
  const theme = useTheme();
  const colors = [
    theme.palette.primary.main,
    theme.palette.secondary.main,
    theme.palette.error.main,
    theme.palette.warning.main,
    theme.palette.info.main,
    theme.palette.success.main,
  ];

  return (
    <Card sx={{ borderRadius: 4, height: 400 }}>
      <CardContent sx={{ p: 3 }}>
        <Typography variant="h6" sx={{ mb: 3, fontWeight: 'bold' }}>
          Genre Distribution
        </Typography>
        
        <Box sx={{ height: 300 }}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ genre, percentage }) => `${genre}: ${percentage}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="count"
              >
                {data.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </Box>
      </CardContent>
    </Card>
  );
};

const ListeningHeatmap: React.FC<{ data: { hour: number; count: number }[] }> = ({ data }) => {
  const theme = useTheme();
  
  const maxCount = Math.max(...data.map(d => d.count));
  
  return (
    <Card sx={{ borderRadius: 4 }}>
      <CardContent sx={{ p: 3 }}>
        <Typography variant="h6" sx={{ mb: 3, fontWeight: 'bold' }}>
          Listening Activity by Hour
        </Typography>
        
        <Grid container spacing={0.5}>
          {data.map((item) => (
            <Grid item xs={0.5} key={item.hour}>
              <Box
                sx={{
                  height: 40,
                  bgcolor: alpha(
                    theme.palette.primary.main, 
                    0.1 + (item.count / maxCount) * 0.8
                  ),
                  borderRadius: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.75rem',
                  fontWeight: 'medium',
                  color: item.count / maxCount > 0.5 ? 'white' : theme.palette.text.primary,
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    transform: 'scale(1.05)',
                    bgcolor: alpha(theme.palette.primary.main, 0.8),
                    color: 'white',
                  },
                }}
                title={`${item.hour}:00 - ${item.count} tracks`}
              >
                {item.hour}
              </Box>
            </Grid>
          ))}
        </Grid>
      </CardContent>
    </Card>
  );
};

const TopArtistsChart: React.FC<{ data: { artist: Artist; playCount: number; minutes: number }[] }> = ({ data }) => {
  const theme = useTheme();
  
  return (
    <Card sx={{ borderRadius: 4, height: 400 }}>
      <CardContent sx={{ p: 3 }}>
        <Typography variant="h6" sx={{ mb: 3, fontWeight: 'bold' }}>
          Top Artists
        </Typography>
        
        <Stack spacing={2}>
          {data.slice(0, 5).map((item, index) => (
            <Box
              key={item.artist.id}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 2,
                p: 2,
                borderRadius: 3,
                bgcolor: alpha(theme.palette.primary.main, 0.05),
                border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
                transition: 'all 0.2s ease',
                '&:hover': {
                  bgcolor: alpha(theme.palette.primary.main, 0.1),
                  transform: 'translateX(4px)',
                },
              }}
            >
              <Typography
                variant="h6"
                sx={{
                  minWidth: 24,
                  textAlign: 'center',
                  fontWeight: 'bold',
                  color: theme.palette.primary.main,
                }}
              >
                {index + 1}
              </Typography>
              
              <Avatar
                src={item.artist.imageUrl || item.artist.image}
                sx={{ width: 40, height: 40 }}
              >
                {item.artist.name.charAt(0)}
              </Avatar>
              
              <Box sx={{ flex: 1 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 'medium' }}>
                  {item.artist.name}
                </Typography>
                <Typography variant="body2" sx={{ color: theme.palette.text.secondary }}>
                  {item.playCount} plays • {Math.round(item.minutes)} minutes
                </Typography>
              </Box>
              
              <Box sx={{ width: 100 }}>
                <LinearProgress
                  variant="determinate"
                  value={(item.playCount / data[0]?.playCount || 1) * 100}
                  sx={{
                    height: 8,
                    borderRadius: 4,
                    bgcolor: alpha(theme.palette.primary.main, 0.1),
                    '& .MuiLinearProgress-bar': {
                      borderRadius: 4,
                      bgcolor: theme.palette.primary.main,
                    },
                  }}
                />
              </Box>
            </Box>
          ))}
        </Stack>
      </CardContent>
    </Card>
  );
};

const MusicTasteRadar: React.FC<{ data: { genre: string; score: number }[] }> = ({ data }) => {
  const theme = useTheme();
  
  return (
    <Card sx={{ borderRadius: 4, height: 400 }}>
      <CardContent sx={{ p: 3 }}>
        <Typography variant="h6" sx={{ mb: 3, fontWeight: 'bold' }}>
          Music Taste Profile
        </Typography>
        
        <Box sx={{ height: 300 }}>
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="80%" data={data}>
              <PolarGrid />
              <PolarAngleAxis dataKey="genre" />
              <PolarRadiusAxis angle={90} domain={[0, 100]} />
              <Radar
                name="Taste Score"
                dataKey="score"
                stroke={theme.palette.primary.main}
                fill={alpha(theme.palette.primary.main, 0.3)}
                fillOpacity={0.6}
              />
            </RadarChart>
          </ResponsiveContainer>
        </Box>
      </CardContent>
    </Card>
  );
};

const ListeningTrendsChart: React.FC<{ data: { month: string; minutes: number }[] }> = ({ data }) => {
  const theme = useTheme();
  
  return (
    <Card sx={{ borderRadius: 4, height: 400 }}>
      <CardContent sx={{ p: 3 }}>
        <Typography variant="h6" sx={{ mb: 3, fontWeight: 'bold' }}>
          Listening Trends
        </Typography>
        
        <Box sx={{ height: 300 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Area
                type="monotone"
                dataKey="minutes"
                stroke={theme.palette.primary.main}
                fill={alpha(theme.palette.primary.main, 0.3)}
                strokeWidth={3}
              />
            </AreaChart>
          </ResponsiveContainer>
        </Box>
      </CardContent>
    </Card>
  );
};

export const MusicStatsComponents: React.FC<MusicTasteProfileProps> = ({ stats }) => {
  const theme = useTheme();
  
  const formatTime = (minutes: number): string => {
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = Math.round(minutes % 60);
    if (hours > 0) {
      return `${hours}h ${remainingMinutes}m`;
    }
    return `${remainingMinutes}m`;
  };

  const radarData = useMemo(() => {
    return stats.topGenres.slice(0, 6).map(genre => ({
      genre: genre.genre,
      score: genre.percentage,
    }));
  }, [stats.topGenres]);

  return (
    <Box>
      {/* Overview Stats */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Listening Time"
            value={formatTime(stats.totalMinutes)}
            subtitle="This month"
            icon={<TimeIcon />}
            color={theme.palette.primary.main}
            trend={12}
          />
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Tracks Played"
            value={stats.totalTracks.toLocaleString()}
            subtitle="Unique tracks"
            icon={<MusicIcon />}
            color={theme.palette.secondary.main}
            trend={8}
          />
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Artists Discovered"
            value={stats.totalArtists}
            subtitle="New this month"
            icon={<ArtistIcon />}
            color={theme.palette.success.main}
            trend={-3}
          />
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Genres Explored"
            value={stats.totalGenres}
            subtitle="Different genres"
            icon={<AlbumIcon />}
            color={theme.palette.warning.main}
            trend={15}
          />
        </Grid>
      </Grid>

      {/* Charts */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <GenreDistributionChart data={stats.topGenres} />
        </Grid>
        
        <Grid item xs={12} md={6}>
          <MusicTasteRadar data={radarData} />
        </Grid>
        
        <Grid item xs={12} md={6}>
          <TopArtistsChart data={stats.topArtists} />
        </Grid>
        
        <Grid item xs={12} md={6}>
          <ListeningTrendsChart data={stats.monthlyTrends} />
        </Grid>
        
        <Grid item xs={12}>
          <ListeningHeatmap data={stats.listeningByHour} />
        </Grid>
      </Grid>
    </Box>
  );
};