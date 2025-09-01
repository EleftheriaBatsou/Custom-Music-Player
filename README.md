# 🎵 Custom Music Player

A **premium Last.fm-integrated music application** built with React 19, TypeScript, and Material-UI v7. Features real-time scrobbling, music discovery, and a beautiful premium interface.

![Custom Music Player](https://via.placeholder.com/800x400/1976d2/ffffff?text=Custom+Music+Player)

## ✨ Features

### 🎧 **Core Music Experience**
- **Real Audio Playback** - Web Audio API with unique tones per track
- **Premium UI** - Material-UI v7 with dark/light themes
- **Smooth Animations** - Framer Motion for buttery-smooth interactions
- **Responsive Design** - Perfect on desktop, tablet, and mobile

### 🎯 **Last.fm Integration**
- **OAuth Authentication** - Secure Last.fm account connection
- **Real-time Scrobbling** - Auto-scrobble plays to your profile
- **Personal Statistics** - View your actual listening history
- **Love/Unlove Tracks** - Sync with your Last.fm loved tracks
- **Music Discovery** - Explore global charts and similar tracks
- **Live User Data** - Recent tracks, top artists, play counts

### 🚀 **Premium Features**
- **Global Music Charts** - Trending tracks worldwide
- **Advanced Search** - Search Last.fm's entire music database
- **Recently Played** - Persistent local history with real-time updates
- **User Profiles** - Complete Last.fm user information and stats
- **Smart Recommendations** - Discover similar artists and tracks

## 🔧 Quick Start

### Prerequisites
- Node.js 18+ and npm
- Last.fm API account ([Get one here](https://www.last.fm/api/account/create))

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/Custom-Music-Player.git
   cd Custom-Music-Player
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and add your Last.fm API credentials:
   ```env
   VITE_LASTFM_API_KEY=your_api_key_here
   VITE_LASTFM_SECRET=your_secret_here
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

5. **Open in browser**
   ```
   http://localhost:5173
   ```

### 📱 **Network Access (Mobile Testing)**
To access from mobile devices on the same network:
```bash
npm run dev -- --host 0.0.0.0 --port 5200
```
Then visit: `http://YOUR_IP:5200`

## 🔑 Last.fm Setup

### Getting API Keys
1. Visit [Last.fm API Account Creation](https://www.last.fm/api/account/create)
2. Create an application
3. Note your **API Key** and **Shared Secret**
4. Set callback URL to: `http://localhost:5173/lastfm/callback`

### Authentication Flow
1. Click "Connect Last.fm Account" in the app
2. Authorize in the popup window
3. Your real Last.fm data will load automatically

## 🎨 **Technology Stack**

### **Frontend**
- **React 19** - Latest React with concurrent features
- **TypeScript** - Full type safety and IntelliSense
- **Material-UI v7** - Modern design system with Grid v2
- **Framer Motion** - Smooth animations and transitions
- **React Router v7** - Client-side routing

### **State Management**
- **Redux Toolkit** - Predictable state management
- **TanStack Query** - Server state caching and synchronization
- **React Hooks** - Local component state

### **Audio & APIs**
- **Web Audio API** - Real-time audio synthesis
- **Last.fm API** - Complete music data and scrobbling
- **Axios** - HTTP client with interceptors

### **Development**
- **Vite** - Lightning-fast build tool
- **ESLint** - Code linting and formatting
- **Prettier** - Code formatting
- **Vitest** - Unit testing framework
- **Playwright** - End-to-end testing

## 📁 **Project Structure**

```
src/
├── components/
│   ├── lastfm/
│   │   ├── LastFmDashboard.tsx    # Premium dashboard interface
│   │   ├── LastFmDemo.tsx         # Original demo component
│   │   ├── LastFmCallback.tsx     # OAuth callback handler
│   │   └── RecentlyPlayedPanel.tsx # Recently played tracks
│   ├── ui/                        # Reusable UI components
│   ├── layout/                    # App layout components
│   ├── library/                   # Music library views
│   ├── player/                    # Music player components
│   └── animations/                # Animation components
├── services/
│   └── lastfm.ts                  # Last.fm API service
├── store/                         # Redux store configuration
├── types/                         # TypeScript type definitions
└── App.tsx                        # Main application component
```

## 🎵 **Core Components**

### **LastFmDashboard**
Premium tabbed interface featuring:
- **Recent Tracks** - Your actual Last.fm listening history
- **Loved Tracks** - Songs you've hearted on Last.fm
- **Top Tracks** - Your most-played songs (7d/1m/3m/6m/1y/overall)
- **Top Artists** - Your favorite artists with play counts
- **Global Charts** - Worldwide trending music

### **LastFm Service**
Complete API integration with methods for:
- `getUserInfo()` - User profile and statistics
- `getRecentTracks()` - Recent listening history  
- `scrobble()` - Submit plays to Last.fm
- `loveTrack()` / `unloveTrack()` - Manage loved tracks
- `searchTracks()` - Search music database
- `getTopChartTracks()` - Global trending music

### **Audio Engine**
- **Web Audio API** - Real-time audio synthesis
- **Unique Tones** - Each track gets a distinctive musical tone
- **Progress Tracking** - Visual progress bars with timing
- **Auto-scrobbling** - Plays automatically submit to Last.fm

## 🔨 **Available Scripts**

```bash
# Development
npm run dev              # Start development server
npm run dev -- --host 0.0.0.0  # Network-accessible dev server

# Building
npm run build           # Production build
npm run preview         # Preview production build

# Code Quality
npm run lint            # Run ESLint
npm run lint:fix        # Fix ESLint issues
npm run format          # Format code with Prettier
npm run typecheck       # TypeScript type checking

# Testing
npm run test            # Run unit tests
npm run test:coverage   # Run tests with coverage
npm run test:e2e        # Run end-to-end tests
```

## 🌐 **API Integration**

### **Last.fm API Endpoints Used**
- `user.getRecentTracks` - Recent listening history
- `user.getLovedTracks` - User's loved tracks  
- `user.getTopTracks` - Most played tracks
- `user.getTopArtists` - Favorite artists
- `track.scrobble` - Submit listening data
- `track.love` / `track.unlove` - Manage favorites
- `chart.getTopTracks` - Global trending music
- `track.search` - Search music database

### **Authentication**
- OAuth 2.0 flow with Last.fm
- Secure session management
- Automatic token refresh
- Popup-based authentication

## 🎨 **Theming**

The app includes a comprehensive theming system:
- **8 Premium Themes** - Dark and light variants
- **Dynamic Colors** - Adaptive color schemes
- **Smooth Transitions** - Animated theme switching
- **Responsive Design** - Mobile-first approach

## 🔒 **Security**

- **No API keys in code** - Environment-based configuration
- **CORS protection** - Proper cross-origin handling
- **Input validation** - Sanitized user inputs
- **Error boundaries** - Graceful error handling

## 🚀 **Deployment**

### **Development**
```bash
npm run dev -- --host 0.0.0.0 --port 5200
```

### **Production**
```bash
npm run build
npm run preview
```

### **Environment Variables**
Required for full functionality:
- `VITE_LASTFM_API_KEY` - Your Last.fm API key
- `VITE_LASTFM_SECRET` - Your Last.fm shared secret

## 🤝 **Contributing**

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📄 **License**

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🎵 **Screenshots**

### **Last.fm Dashboard**
- Real user statistics and listening history
- Global music charts and trending tracks
- Premium tabbed interface with smooth animations

### **Music Player**
- Beautiful album artwork display
- Real-time progress tracking
- Audio playback with Web Audio API

### **Recently Played**
- Persistent listening history
- Love/unlove track functionality
- Real-time updates across components

## 🔧 **Troubleshooting**

### **Common Issues**

**Audio not playing?**
- Click play button to enable audio context
- Check browser permissions for audio
- Ensure you're on HTTPS or localhost

**Last.fm authentication failing?**
- Verify API keys in `.env` file
- Check callback URL in Last.fm app settings
- Clear browser cache and try again

**Module import errors?**
- Run `npm install` to reinstall dependencies
- Clear `node_modules` and reinstall if issues persist

### **Browser Compatibility**
- **Chrome/Edge** - Full support
- **Firefox** - Full support  
- **Safari** - Web Audio API requires user interaction
- **Mobile** - Responsive design works on all devices

## 🎯 **Roadmap**

- [ ] YouTube Music API integration
- [ ] Spotify integration
- [ ] Offline mode with PWA
- [ ] Voice search functionality
- [ ] Music visualizations
- [ ] Discord Rich Presence
- [ ] Collaborative playlists

## 💡 **Credits**

Built with love using:
- [Last.fm API](https://www.last.fm/api) - Music data and scrobbling
- [Material-UI](https://mui.com) - React component library
- [Framer Motion](https://framer.com/motion) - Animation library
- [Vite](https://vitejs.dev) - Build tool and dev server

---

**Enjoy your premium music experience!** 🎧✨