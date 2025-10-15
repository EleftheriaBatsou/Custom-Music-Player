import { lastfmService, type LastFmTrack, type LastFmArtist } from '../lastfm';
import type { Track, Mixtape, MixtapeTheme } from '../../types';

// Simple helper to convert Last.fm track into internal Track
function mapLastFmTrackToInternal(t: LastFmTrack): Track {
  const title = t.name;
  const artist = t.artist?.['#text'] || 'Unknown Artist';
  const albumTitle = t.album?.['#text'] || 'Single';
  const artwork =
    (t.image && t.image.length
      ? t.image.find((img) => img.size === 'extralarge')?.['#text'] ||
        t.image.find((img) => img.size === 'large')?.['#text']
      : undefined) || 'https://via.placeholder.com/300x300/666/fff?text=No+Image';

  // Use a placeholder audio URL. The AudioSource optimizes URL; keep it a valid audio endpoint.
  // In a real app this would point to an actual stream. Here we use a static demo file.
  const audioUrl = `https://cdn.jsdelivr.net/gh/korlibs/js-samples-assets@master/audio/mp3/8bit.mp3`;

  return {
    id: `${artist}-${title}-${Math.random().toString(36).slice(2, 9)}`,
    title,
    artist,
    album: albumTitle,
    duration: 180, // default to 3 minutes when unknown
    artwork,
    audioUrl,
    quality: 'standard',
    genre: undefined,
    year: undefined,
    isExplicit: false,
    isLiked: t.loved === '1',
    trackNumber: undefined,
    bitrate: 128,
    fileSize: undefined,
    language: undefined,
    copyright: undefined,
    publishedYear: undefined,
    dateAdded: new Date(),
  };
}

function uniqBy<T>(items: T[], keyFn: (i: T) => string): T[] {
  const seen = new Set<string>();
  const out: T[] = [];
  for (const i of items) {
    const k = keyFn(i);
    if (!seen.has(k)) {
      seen.add(k);
      out.push(i);
    }
  }
  return out;
}

async function getUserContext(username?: string) {
  const user = username || lastfmService.getCurrentUsername();
  const recent = await lastfmService.getRecentTracks(user, 200);
  const loved = await lastfmService.getLovedTracks(user, 200);
  const topArtists = await lastfmService.getTopArtists(user, '3month', 25);

  const recentKey = new Set(recent.map((t) => `${t.artist?.['#text'] ?? ''}|||${t.name}`));
  const lovedKey = new Set(loved.map((t) => `${t.artist?.['#text'] ?? ''}|||${t.name}`));
  const knownArtists = new Set(recent.map((t) => t.artist?.['#text']).filter(Boolean) as string[]);

  return { recent, loved, topArtists, recentKey, lovedKey, knownArtists };
}

async function discoverNewMixtape(): Promise<Mixtape> {
  const { topArtists, recentKey, lovedKey, knownArtists } = await getUserContext();

  // Fetch similar artists for each top artist
  const similarArtists: LastFmArtist[] = [];
  for (const artist of topArtists) {
    try {
      const sims = await lastfmService.getSimilarArtists(artist.name, 10);
      similarArtists.push(...sims);
    } catch {
      // ignore failures for individual artists
    }
  }

  // Filter out already-known artists
  const candidateArtists = uniqBy(
    similarArtists.filter((a) => !knownArtists.has(a.name)),
    (a) => a.name,
  );

  // For each candidate artist, get top chart tracks or similar tracks
  const candidateTracks: LastFmTrack[] = [];
  for (const cand of candidateArtists.slice(0, 30)) {
    try {
      const sims = await lastfmService.searchTracks(`${cand.name}`, 3);
      candidateTracks.push(...sims);
    } catch {
      // ignore failure
    }
  }

  // Mix in global chart tracks to add popularity signal
  let chartTracks: LastFmTrack[] = [];
  try {
    chartTracks = await lastfmService.getTopChartTracks(20);
  } catch {
    chartTracks = [];
  }

  // Score and assemble
  const scored: { t: LastFmTrack; score: number; novelty: number }[] = [];
  for (const t of candidateTracks.concat(chartTracks)) {
    const key = `${t.artist?.['#text'] ?? ''}|||${t.name}`;
    const isRecent = recentKey.has(key);
    const isLoved = lovedKey.has(key);
    const novelty = (!isRecent && !isLoved) ? 1 : 0.2;

    // Basic heuristic score
    let score = novelty;
    // Boost if appears in charts
    if (chartTracks.includes(t)) score += 0.3;

    scored.push({ t, score, novelty });
  }

  // Sort and deduplicate
  const sorted = scored
    .sort((a, b) => b.score - a.score)
    .map((s) => s.t);

  const unique = uniqBy(sorted, (t) => `${t.artist?.['#text'] ?? ''}|||${t.name}`);

  // Balance known vs new: 60/40 favor novelty
  const mixtapeTracks = unique.slice(0, 30).map(mapLastFmTrackToInternal);

  const knownRatio = mixtapeTracks.filter((tr) => {
    const key = `${tr.artist}|||${tr.title}`;
    return recentKey.has(key) || lovedKey.has(key);
  }).length / Math.max(1, mixtapeTracks.length);

  const noveltyRatio = 1 - knownRatio;

  return {
    id: `mixtape_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    name: 'Discover New',
    theme: 'Discover New',
    description: 'Fresh picks based on your taste and similar artists, sprinkled with trending tracks.',
    tracks: mixtapeTracks,
    lastGenerated: new Date(),
    stats: {
      trackCount: mixtapeTracks.length,
      knownRatio,
      noveltyRatio,
    },
  };
}

// Collaborative mixtape generation:
// blends multiple users' top artists, recents, and loved tracks,
// generating a balanced mix across participants.
export async function discoverNewCollaborativeMixtape(usernames: string[]): Promise<Mixtape> {
  const contexts = [];
  for (const u of usernames) {
    try {
      const ctx = await getUserContext(u);
      contexts.push({ username: u, ...ctx });
    } catch {
      // skip failing user
    }
  }

  // Fallback to current user if none resolved
  if (contexts.length === 0) {
    const ctx = await getUserContext();
    contexts.push({ username: lastfmService.getCurrentUsername() || 'me', ...ctx });
  }

  // Aggregate artists and track keys across users
  const allTopArtists: LastFmArtist[] = [];
  const allKnownArtists = new Set<string>();
  const allRecentKeys = new Set<string>();
  const allLovedKeys = new Set<string>();

  for (const c of contexts) {
    allTopArtists.push(...c.topArtists);
    c.knownArtists.forEach((a: string) => allKnownArtists.add(a));
    c.recentKey.forEach((k: string) => allRecentKeys.add(k));
    c.lovedKey.forEach((k: string) => allLovedKeys.add(k));
  }

  // Expand via similar artists
  const similarArtists: LastFmArtist[] = [];
  for (const artist of uniqBy(allTopArtists, (a) => a.name).slice(0, 40)) {
    try {
      const sims = await lastfmService.getSimilarArtists(artist.name, 8);
      similarArtists.push(...sims);
    } catch {}
  }

  // Candidates not already known by the group
  const candidateArtists = uniqBy(
    similarArtists.filter((a) => !allKnownArtists.has(a.name)),
    (a) => a.name,
  );

  // Pull candidate tracks by searching artist names
  const candidateTracks: LastFmTrack[] = [];
  for (const cand of candidateArtists.slice(0, 40)) {
    try {
      const found = await lastfmService.searchTracks(`${cand.name}`, 3);
      candidateTracks.push(...found);
    } catch {}
  }

  // Add chart tracks for diversity
  let chartTracks: LastFmTrack[] = [];
  try {
    chartTracks = await lastfmService.getTopChartTracks(20);
  } catch {}

  const scored: { t: LastFmTrack; score: number }[] = [];
  for (const t of candidateTracks.concat(chartTracks)) {
    const key = `${t.artist?.['#text'] ?? ''}|||${t.name}`;
    const isRecent = allRecentKeys.has(key);
    const isLoved = allLovedKeys.has(key);

    let score = 0.6; // base
    score += isLoved ? 0.2 : 0;
    score += isRecent ? 0.1 : 0;
    if (chartTracks.includes(t)) score += 0.2;

    scored.push({ t, score });
  }

  const sorted = scored.sort((a, b) => b.score - a.score).map((s) => s.t);
  const unique = uniqBy(sorted, (t) => `${t.artist?.['#text'] ?? ''}|||${t.name}`);

  const mixtapeTracks = unique.slice(0, 40).map(mapLastFmTrackToInternal);

  const knownRatio =
    mixtapeTracks.filter((tr) => {
      const key = `${tr.artist}|||${tr.title}`;
      return allRecentKeys.has(key) || allLovedKeys.has(key);
    }).length / Math.max(1, mixtapeTracks.length);

  const noveltyRatio = 1 - knownRatio;

  return {
    id: `mixtape_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    name: 'Discover Together',
    theme: 'Discover New',
    description: `A blended mix based on ${usernames.join(', ')}'s listening tastes.`,
    tracks: mixtapeTracks,
    lastGenerated: new Date(),
    participants: usernames,
    stats: {
      trackCount: mixtapeTracks.length,
      knownRatio,
      noveltyRatio,
    },
  };
}

export async function generateMixtape(theme: MixtapeTheme): Promise<Mixtape> {
  try {
    switch (theme) {
      case 'Discover New':
        return await discoverNewMixtape();
      case 'Morning Focus':
      case 'Energy Boost':
      case 'Deep Cuts':
      default: {
        // For now reuse Discover New and adjust description; future: filter by tags/tempo
        const base = await discoverNewMixtape();
        return {
          ...base,
          name: theme,
          theme,
          description:
            theme === 'Morning Focus'
              ? 'Calm, focused selections to start your day.'
              : theme === 'Energy Boost'
              ? 'High-energy tracks to power your session.'
              : theme === 'Deep Cuts'
              ? 'Less obvious selections from favorite artists.'
              : base.description,
        };
      }
    }
  } catch (error) {
    // Fallback demo mixtape when Last.fm is not configured or rate-limited
    const demoTrack = (title: string, artist: string, artworkColor: string): Track => ({
      id: `${artist}-${title}-${Math.random().toString(36).slice(2, 9)}`,
      title,
      artist,
      album: 'Demo',
      duration: 180,
      artwork: `https://via.placeholder.com/300x300/${artworkColor}/fff?text=${encodeURIComponent(title)}`,
      audioUrl: `https://cdn.jsdelivr.net/gh/korlibs/js-samples-assets@master/audio/mp3/8bit.mp3`,
      quality: 'standard',
      dateAdded: new Date(),
      isExplicit: false,
    });
    const tracks: Track[] = [
      demoTrack('Demo Track A', 'Demo Artist', '1976d2'),
      demoTrack('Demo Track B', 'Demo Artist', '9c27b0'),
      demoTrack('Demo Track C', 'Another Artist', 'ef6c00'),
      demoTrack('Demo Track D', 'Another Artist', '2e7d32'),
      demoTrack('Demo Track E', 'Third Artist', 'c62828'),
    ];
    return {
      id: `mixtape_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      name: theme,
      theme,
      description:
        'Demo mixtape generated because Last.fm API is not configured. Add API keys to unlock real recommendations.',
      tracks,
      lastGenerated: new Date(),
      stats: {
        trackCount: tracks.length,
        knownRatio: 0,
        noveltyRatio: 1,
      },
    };
  }
}