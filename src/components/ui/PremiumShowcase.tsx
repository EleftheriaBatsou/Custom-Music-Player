// Premium Theme Showcase - Demo all premium features
import React, { useState } from 'react';
import { 
  Grid, 
  Card, 
  CardContent, 
  CardActions,
  Typography,
  IconButton,
  Chip,
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Divider,
  Box,
  Stack,
} from '@mui/material';
import { 
  PlayArrow, 
  Favorite, 
  Share, 
  MoreVert,
  MusicNote,
  Album,
  Person,
  QueueMusic,
  Settings,
  Palette,
  Animation,
  TextFields,
  PhoneAndroid,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { 
  useTheme, 
  useThemeTransition, 
  useBackgroundEffects,
  ThemeSelector,
} from './ThemeProvider';
import { premiumThemeConfigs } from '../../styles/theme';
import { 
  PremiumButton,
  PremiumCard,
  PremiumSwitch,
  PremiumSlider,
  PremiumFAB,
  PremiumToast,
  PremiumDialog,
  PremiumMenu,
  PremiumLoader,
} from './PremiumComponents';
import {
  PremiumHeading,
  PremiumText,
  TypewriterText,
  AnimatedCounter,
  RevealText,
  MarqueeText,
  TypographyShowcase,
  useFontLoader,
} from './PremiumTypography';
import {
  PremiumContainer,
  PremiumMobileNav,
  PremiumAppBar,
  ResponsiveGrid,
  useResponsive,
  useAdaptiveDensity,
} from './ResponsivePremium';

export const PremiumShowcase: React.FC = () => {
  const { 
    themeConfig, 
    premiumTheme, 
    availableThemes,
    animationsEnabled,
  } = useTheme();
  const { getHoverProps } = useThemeTransition();
  const { isMobile, isTablet } = useResponsive();
  const density = useAdaptiveDensity();
  const fontsLoaded = useFontLoader();
  
  // Component states
  const [selectedTab, setSelectedTab] = useState('themes');
  const [showToast, setShowToast] = useState(false);
  const [showDialog, setShowDialog] = useState(false);
  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);
  const [sliderValue, setSliderValue] = useState(50);
  const [switchValue, setSwitchValue] = useState(true);
  
  // Initialize background effects
  useBackgroundEffects();
  
  // Demo data
  const demoSongs = [
    { title: 'Midnight Jazz', artist: 'Blue Notes', album: 'Evening Collection', duration: '4:32' },
    { title: 'Aurora Dreams', artist: 'Northern Lights', album: 'Cosmic Journey', duration: '3:45' },
    { title: 'Carbon Fiber', artist: 'Neon Pulse', album: 'Electric Nights', duration: '3:12' },
    { title: 'Sunset Boulevard', artist: 'Golden Hour', album: 'California Vibes', duration: '5:21' },
    { title: 'Ocean Waves', artist: 'Coastal Breeze', album: 'Aquatic Sounds', duration: '4:18' },
  ];
  
  const navigationItems = [
    { label: 'Themes', icon: <Palette />, value: 'themes' },
    { label: 'Components', icon: <Settings />, value: 'components' },
    { label: 'Typography', icon: <TextFields />, value: 'typography' },
    { label: 'Mobile', icon: <PhoneAndroid />, value: 'mobile' },
  ];
  
  const menuItems = [
    { label: 'Add to Playlist', onClick: () => {}, icon: <QueueMusic /> },
    { label: 'Share', onClick: () => setShowToast(true), icon: <Share /> },
    { label: 'View Artist', onClick: () => {}, icon: <Person /> },
  ];
  
  if (!fontsLoaded) {
    return (
      <PremiumContainer centerContent fullHeight>
        <PremiumLoader size={60} />
        <PremiumText style={{ marginTop: '16px' }}>Loading Premium Fonts...</PremiumText>
      </PremiumContainer>
    );
  }
  
  return (
    <div style={{ 
      minHeight: '100vh',
      background: themeConfig.background.default,
      paddingBottom: isMobile ? '100px' : '24px',
    }}>
      {/* Premium App Bar */}
      <PremiumAppBar
        title="Premium Showcase"
        transparent
        hideOnScroll
        rightActions={[
          <IconButton 
            onClick={() => setShowDialog(true)}
            sx={{ color: themeConfig.text.primary }}
          >
            <Settings />
          </IconButton>
        ]}
      />
      
      {/* Main Content */}
      <PremiumContainer style={{ paddingTop: isMobile ? '80px' : '96px' }}>
        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          style={{ textAlign: 'center', marginBottom: '48px' }}
        >
          <PremiumHeading variant="h1" gradient animate style={{ marginBottom: '16px' }}>
            Premium Theme System
          </PremiumHeading>
          
          <PremiumText variant="h6" enhance style={{ marginBottom: '24px', opacity: 0.8 }}>
            Experience the future of music with our premium theming system
          </PremiumText>
          
          <Stack direction="row" spacing={2} justifyContent="center" flexWrap="wrap" style={{ marginBottom: '32px' }}>
            <Chip 
              label={`Theme: ${themeConfig.displayName}`} 
              sx={{ 
                background: `${themeConfig.primary}20`,
                color: themeConfig.primary,
                border: `1px solid ${themeConfig.primary}40`,
              }}
            />
            <Chip 
              label={`Animations: ${animationsEnabled ? 'On' : 'Off'}`} 
              sx={{ 
                background: `${themeConfig.secondary}20`,
                color: themeConfig.secondary,
                border: `1px solid ${themeConfig.secondary}40`,
              }}
            />
            <Chip 
              label={`Device: ${isMobile ? 'Mobile' : isTablet ? 'Tablet' : 'Desktop'}`} 
              sx={{ 
                background: `${themeConfig.accent}20`,
                color: themeConfig.accent,
                border: `1px solid ${themeConfig.accent}40`,
              }}
            />
          </Stack>
          
          <Stack direction="row" spacing={2} justifyContent="center">
            <AnimatedCounter value={8} suffix=" Themes" variant="h4" />
            <AnimatedCounter value={50} suffix="+ Components" variant="h4" />
            <AnimatedCounter value={100} suffix="% Premium" variant="h4" />
          </Stack>
        </motion.div>
        
        {/* Content Sections */}
        {selectedTab === 'themes' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          >
            <PremiumHeading variant="h2" style={{ marginBottom: '24px' }}>
              Premium Themes
            </PremiumHeading>
            
            <Grid container spacing={3} style={{ marginBottom: '32px' }}>
              {availableThemes.map((themeName) => {
                const config = premiumThemeConfigs[themeName];
                return (
                  <Grid item xs={12} sm={6} md={4} lg={3} key={themeName}>
                    <PremiumCard
                      {...getHoverProps()}
                      hoverEffect="lift"
                      style={{
                        cursor: 'pointer',
                        border: premiumTheme === themeName ? `2px solid ${themeConfig.primary}` : 'none',
                      }}
                      onClick={() => {
                        // This would be handled by ThemeSelector
                      }}
                    >
                      <CardContent>
                        <div
                          style={{
                            height: '60px',
                            borderRadius: '12px',
                            background: config.effects.gradient || config.primary,
                            marginBottom: '16px',
                          }}
                        />
                        <Typography variant="h6" style={{ color: themeConfig.text.primary, marginBottom: '8px' }}>
                          {config.displayName}
                        </Typography>
                        <Typography variant="body2" style={{ color: themeConfig.text.secondary }}>
                          {config.description}
                        </Typography>
                      </CardContent>
                    </PremiumCard>
                  </Grid>
                );
              })}
            </Grid>
            
            <ThemeSelector />
          </motion.div>
        )}
        
        {selectedTab === 'components' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          >
            <PremiumHeading variant="h2" style={{ marginBottom: '24px' }}>
              Premium Components
            </PremiumHeading>
            
            <Grid container spacing={3}>
              {/* Buttons */}
              <Grid item xs={12} md={6}>
                <PremiumCard>
                  <CardContent>
                    <Typography variant="h6" style={{ color: themeConfig.text.primary, marginBottom: '16px' }}>
                      Premium Buttons
                    </Typography>
                    <Stack spacing={2}>
                      <PremiumButton variant="contained">Primary Button</PremiumButton>
                      <PremiumButton variant="outlined">Outlined Button</PremiumButton>
                      <PremiumButton variant="contained" className="pulse">Pulse Effect</PremiumButton>
                    </Stack>
                  </CardContent>
                </PremiumCard>
              </Grid>
              
              {/* Controls */}
              <Grid item xs={12} md={6}>
                <PremiumCard>
                  <CardContent>
                    <Typography variant="h6" style={{ color: themeConfig.text.primary, marginBottom: '16px' }}>
                      Premium Controls
                    </Typography>
                    <Stack spacing={3}>
                      <div>
                        <Typography variant="body2" style={{ color: themeConfig.text.secondary, marginBottom: '8px' }}>
                          Premium Switch
                        </Typography>
                        <PremiumSwitch 
                          checked={switchValue} 
                          onChange={(e) => setSwitchValue(e.target.checked)} 
                        />
                      </div>
                      <div>
                        <Typography variant="body2" style={{ color: themeConfig.text.secondary, marginBottom: '8px' }}>
                          Premium Slider: {sliderValue}%
                        </Typography>
                        <PremiumSlider 
                          value={sliderValue} 
                          onChange={(_, value) => setSliderValue(value as number)} 
                        />
                      </div>
                    </Stack>
                  </CardContent>
                </PremiumCard>
              </Grid>
              
              {/* Music Cards */}
              <Grid item xs={12}>
                <PremiumCard>
                  <CardContent>
                    <Typography variant="h6" style={{ color: themeConfig.text.primary, marginBottom: '16px' }}>
                      Music Library
                    </Typography>
                    <List>
                      {demoSongs.map((song, index) => (
                        <React.Fragment key={index}>
                          <ListItem
                            component={motion.div}
                            {...getHoverProps()}
                            style={{ 
                              borderRadius: '12px', 
                              margin: '4px 0',
                              padding: '12px',
                            }}
                          >
                            <ListItemAvatar>
                              <Avatar sx={{ 
                                background: themeConfig.effects.gradient || themeConfig.primary,
                                color: themeConfig.text.primary,
                              }}>
                                <MusicNote />
                              </Avatar>
                            </ListItemAvatar>
                            <ListItemText
                              primary={song.title}
                              secondary={`${song.artist} • ${song.album}`}
                              primaryTypographyProps={{ 
                                style: { color: themeConfig.text.primary, fontWeight: 500 } 
                              }}
                              secondaryTypographyProps={{ 
                                style: { color: themeConfig.text.secondary } 
                              }}
                            />
                            <Typography variant="caption" style={{ color: themeConfig.text.secondary, marginRight: '16px' }}>
                              {song.duration}
                            </Typography>
                            <IconButton 
                              sx={{ color: themeConfig.primary }}
                              onClick={() => setShowToast(true)}
                            >
                              <PlayArrow />
                            </IconButton>
                            <IconButton 
                              sx={{ color: themeConfig.text.secondary }}
                              onClick={() => {}}
                            >
                              <Favorite />
                            </IconButton>
                            <IconButton 
                              sx={{ color: themeConfig.text.secondary }}
                              onClick={(e) => setMenuAnchor(e.currentTarget)}
                            >
                              <MoreVert />
                            </IconButton>
                          </ListItem>
                          {index < demoSongs.length - 1 && (
                            <Divider sx={{ backgroundColor: `${themeConfig.primary}20`, margin: '0 16px' }} />
                          )}
                        </React.Fragment>
                      ))}
                    </List>
                  </CardContent>
                </PremiumCard>
              </Grid>
            </Grid>
          </motion.div>
        )}
        
        {selectedTab === 'typography' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          >
            <TypographyShowcase />
            
            <Grid container spacing={3} style={{ marginTop: '24px' }}>
              <Grid item xs={12} md={6}>
                <PremiumCard>
                  <CardContent>
                    <Typography variant="h6" style={{ color: themeConfig.text.primary, marginBottom: '16px' }}>
                      Typewriter Effect
                    </Typography>
                    <TypewriterText 
                      text="This text appears with a typewriter effect, perfect for dynamic content presentation."
                      speed={50}
                    />
                  </CardContent>
                </PremiumCard>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <PremiumCard>
                  <CardContent>
                    <Typography variant="h6" style={{ color: themeConfig.text.primary, marginBottom: '16px' }}>
                      Text Reveal
                    </Typography>
                    <RevealText delay={0.5} stagger={0.1}>
                      Words appear one by one with smooth animation effects for enhanced user engagement.
                    </RevealText>
                  </CardContent>
                </PremiumCard>
              </Grid>
              
              <Grid item xs={12}>
                <PremiumCard>
                  <CardContent>
                    <Typography variant="h6" style={{ color: themeConfig.text.primary, marginBottom: '16px' }}>
                      Marquee Text (Hover to pause)
                    </Typography>
                    <MarqueeText speed={40}>
                      This is a long text that scrolls horizontally when it doesn't fit in the container. Hover to pause the animation.
                    </MarqueeText>
                  </CardContent>
                </PremiumCard>
              </Grid>
            </Grid>
          </motion.div>
        )}
        
        {selectedTab === 'mobile' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          >
            <PremiumHeading variant="h2" style={{ marginBottom: '24px' }}>
              Mobile Experience
            </PremiumHeading>
            
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <PremiumCard>
                  <CardContent>
                    <Typography variant="h6" style={{ color: themeConfig.text.primary, marginBottom: '16px' }}>
                      Device Information
                    </Typography>
                    <Stack spacing={1}>
                      <Typography style={{ color: themeConfig.text.secondary }}>
                        Screen: {isMobile ? 'Mobile' : isTablet ? 'Tablet' : 'Desktop'}
                      </Typography>
                      <Typography style={{ color: themeConfig.text.secondary }}>
                        Spacing: {density.spacing}x
                      </Typography>
                      <Typography style={{ color: themeConfig.text.secondary }}>
                        Button Size: {density.buttonSize}
                      </Typography>
                    </Stack>
                  </CardContent>
                </PremiumCard>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <PremiumCard>
                  <CardContent>
                    <Typography variant="h6" style={{ color: themeConfig.text.primary, marginBottom: '16px' }}>
                      Responsive Features
                    </Typography>
                    <Stack spacing={1}>
                      <Typography style={{ color: themeConfig.text.secondary }}>
                        ✓ Adaptive density
                      </Typography>
                      <Typography style={{ color: themeConfig.text.secondary }}>
                        ✓ Touch gestures
                      </Typography>
                      <Typography style={{ color: themeConfig.text.secondary }}>
                        ✓ Mobile navigation
                      </Typography>
                      <Typography style={{ color: themeConfig.text.secondary }}>
                        ✓ Swipeable drawers
                      </Typography>
                    </Stack>
                  </CardContent>
                </PremiumCard>
              </Grid>
            </Grid>
          </motion.div>
        )}
      </PremiumContainer>
      
      {/* Premium Mobile Navigation */}
      <PremiumMobileNav
        items={navigationItems}
        value={selectedTab}
        onChange={setSelectedTab}
      />
      
      {/* Premium FAB */}
      <PremiumFAB pulseEffect onClick={() => setShowDialog(true)}>
        <Animation />
      </PremiumFAB>
      
      {/* Premium Toast */}
      <PremiumToast
        open={showToast}
        message="Premium feature activated!"
        severity="success"
        onClose={() => setShowToast(false)}
      />
      
      {/* Premium Dialog */}
      <PremiumDialog
        open={showDialog}
        onClose={() => setShowDialog(false)}
        title="Premium Settings"
        actions={
          <>
            <PremiumButton onClick={() => setShowDialog(false)} variant="outlined">
              Cancel
            </PremiumButton>
            <PremiumButton onClick={() => setShowDialog(false)} variant="contained">
              Save
            </PremiumButton>
          </>
        }
      >
        <Typography style={{ color: themeConfig.text.primary }}>
          Configure your premium experience with advanced theming options, 
          custom animations, and responsive behaviors.
        </Typography>
      </PremiumDialog>
      
      {/* Premium Menu */}
      <PremiumMenu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={() => setMenuAnchor(null)}
        items={menuItems}
      />
    </div>
  );
};

export default PremiumShowcase;