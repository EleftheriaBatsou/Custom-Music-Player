import React, { useState } from 'react';
import { useAppDispatch, useAppSelector } from '../../store';
import { createCollaborativeMixtape } from '../../store/slices/mixtapesSlice';
import type { MixtapeTheme } from '../../types';
import { Link } from 'react-router-dom';

const themes: MixtapeTheme[] = ['Discover New', 'Morning Focus', 'Energy Boost', 'Deep Cuts'];

export const MixtapeCollaborative: React.FC = () => {
  const dispatch = useAppDispatch();
  const { isLoading, error } = useAppSelector((s) => s.mixtapes);
  const [usernamesInput, setUsernamesInput] = useState('');
  const [selectedTheme, setSelectedTheme] = useState<MixtapeTheme>('Discover New');

  const usernames = usernamesInput
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  const handleGenerate = () => {
    if (usernames.length < 2) {
      alert('Please enter at least two Last.fm usernames separated by commas.');
      return;
    }
    dispatch(createCollaborativeMixtape({ usernames, theme: selectedTheme }));
  };

  return (
    <div style={{ padding: 24 }}>
      <h2>Collaborative Mixtapes</h2>
      <p>Blend listening histories from multiple Last.fm users to create a shared mixtape.</p>

      <div style={{ marginTop: 12 }}>
        <label htmlFor="usernames" style={{ display: 'block', fontWeight: 600 }}>
          Last.fm usernames (comma-separated)
        </label>
        <input
          id="usernames"
          type="text"
          value={usernamesInput}
          onChange={(e) => setUsernamesInput(e.target.value)}
          placeholder="e.g., alice,bob,charlie"
          style={{
            width: '100%',
            maxWidth: 520,
            padding: '8px 12px',
            borderRadius: 8,
            border: '1px solid #ccc',
            marginTop: 6,
          }}
        />
      </div>

      <div style={{ marginTop: 12 }}>
        <label htmlFor="theme" style={{ display: 'block', fontWeight: 600 }}>
          Theme
        </label>
        <select
          id="theme"
          value={selectedTheme}
          onChange={(e) => setSelectedTheme(e.target.value as MixtapeTheme)}
          style={{
            width: 240,
            padding: '8px 12px',
            borderRadius: 8,
            border: '1px solid #ccc',
            marginTop: 6,
          }}
        >
          {themes.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>

      <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
        <button
          onClick={handleGenerate}
          disabled={isLoading}
          style={{
            padding: '8px 12px',
            borderRadius: 8,
            border: '1px solid #1976d2',
            background: '#1976d2',
            color: '#fff',
            cursor: 'pointer',
          }}
        >
          Generate Collaborative Mix
        </button>
        <Link to="/mixtapes">
          <button
            style={{
              padding: '8px 12px',
              borderRadius: 8,
              border: '1px solid #555',
              background: '#fff',
              color: '#333',
              cursor: 'pointer',
            }}
          >
            Back to Mixtapes
          </button>
        </Link>
      </div>

      {isLoading && <div style={{ marginTop: 12 }}>Generating...</div>}
      {error && <div style={{ marginTop: 12, color: 'red' }}>{error}</div>}

      <p style={{ marginTop: 24, color: '#666', fontSize: 13 }}>
        Tip: Users must have public listening histories for best results. If API keys or profiles are unavailable,
        a demo playlist will be generated.
      </p>
    </div>
  );
};

export default MixtapeCollaborative;