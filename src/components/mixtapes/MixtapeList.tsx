import React, { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../../store';
import { createMixtape, setActiveMixtape } from '../../store/slices/mixtapesSlice';
import type { MixtapeTheme } from '../../types';
import { Link } from 'react-router-dom';

const themes: MixtapeTheme[] = ['Discover New', 'Morning Focus', 'Energy Boost', 'Deep Cuts'];

export const MixtapeList: React.FC = () => {
  const dispatch = useAppDispatch();
  const { order, mixtapes, isLoading, error } = useAppSelector((s) => s.mixtapes);

  useEffect(() => {
    // Lazy create default mixtape on first visit
    if (order.length === 0 && !isLoading) {
      dispatch(createMixtape('Discover New'));
    }
  }, [order.length, isLoading, dispatch]);

  return (
    <div style={{ padding: 24 }}>
      <h2>Smart Mixtapes</h2>
      <p>Create dynamic auto-playlists tailored to your taste. Pick a theme to generate a mix.</p>

      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
        {themes.map((t) => (
          <button
            key={t}
            onClick={() => dispatch(createMixtape(t))}
            disabled={isLoading}
            style={{
              padding: '8px 12px',
              borderRadius: 8,
              border: '1px solid #ddd',
              cursor: 'pointer',
              background: '#fafafa',
            }}
          >
            Generate: {t}
          </button>
        ))}
        <Link to="/mixtapes/collaborative">
          <button
            style={{
              padding: '8px 12px',
              borderRadius: 8,
              border: '1px solid #1976d2',
              background: '#1976d2',
              color: '#fff',
              cursor: 'pointer',
            }}
          >
            Collaborative Mix
          </button>
        </Link>
      </div>

      {isLoading && <div>Generating mixtape...</div>}
      {error && <div style={{ color: 'red' }}>{error}</div>}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
        {order.map((id) => {
          const m = mixtapes[id];
          return (
            <div
              key={id}
              style={{
                border: '1px solid #eee',
                borderRadius: 12,
                padding: 16,
                background: '#fff',
                boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
              }}
            >
              <h3 style={{ marginTop: 0 }}>{m.name}</h3>
              <p style={{ marginTop: 4, color: '#666' }}>{m.description}</p>
              <p style={{ marginTop: 8, fontSize: 13 }}>
                {m.stats?.trackCount ?? m.tracks.length} tracks · refreshed {m.lastGenerated.toLocaleTimeString()}
              </p>
              <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                <Link to={`/mixtapes/${id}`} onClick={() => dispatch(setActiveMixtape(id))}>
                  <button
                    style={{
                      padding: '6px 10px',
                      borderRadius: 6,
                      border: '1px solid #1976d2',
                      background: '#1976d2',
                      color: '#fff',
                      cursor: 'pointer',
                    }}
                  >
                    Open
                  </button>
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MixtapeList;