import React from 'react';
import { useParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store';
import { refreshMixtape } from '../../store/slices/mixtapesSlice';
import { setQueue, play } from '../../store/slices/playerSlice';
import type { QueueItem } from '../../types';

export const MixtapeDetail: React.FC = () => {
  const { id } = useParams();
  const dispatch = useAppDispatch();
  const mixtape = useAppSelector((s) => (id ? s.mixtapes.mixtapes[id] : null));

  if (!id || !mixtape) {
    return <div style={{ padding: 24 }}>Mixtape not found.</div>;
  }

  const handlePlayAll = () => {
    const queue: QueueItem[] = mixtape.tracks.map((track) => ({
      track,
      id: `q_${mixtape.id}_${track.id}`,
      addedAt: new Date(),
      source: 'suggestion',
    }));
    dispatch(setQueue({ queue, index: 0 }));
    dispatch(play());
  };

  const handleRegenerate = () => {
    dispatch(refreshMixtape({ id: mixtape.id, theme: mixtape.theme }));
  };

  return (
    <div style={{ padding: 24 }}>
      <h2>{mixtape.name}</h2>
      <p style={{ color: '#666' }}>{mixtape.description}</p>
      <p style={{ fontSize: 13 }}>
        {mixtape.stats?.trackCount ?? mixtape.tracks.length} tracks · last refreshed{' '}
        {mixtape.lastGenerated.toLocaleString()}
      </p>

      <div style={{ display: 'flex', gap: 8, margin: '12px 0' }}>
        <button
          onClick={handlePlayAll}
          style={{
            padding: '8px 12px',
            borderRadius: 8,
            border: '1px solid #1976d2',
            background: '#1976d2',
            color: '#fff',
            cursor: 'pointer',
          }}
        >
          Play All
        </button>
        <button
          onClick={handleRegenerate}
          style={{
            padding: '8px 12px',
            borderRadius: 8,
            border: '1px solid #555',
            background: '#fff',
            color: '#333',
            cursor: 'pointer',
          }}
        >
          Regenerate
        </button>
      </div>

      <ul style={{ listStyle: 'none', padding: 0, marginTop: 16 }}>
        {mixtape.tracks.map((tr, idx) => (
          <li
            key={tr.id}
            style={{
              display: 'grid',
              gridTemplateColumns: '64px 1fr auto',
              gap: 12,
              alignItems: 'center',
              padding: '8px 0',
              borderBottom: '1px solid #eee',
            }}
          >
            <img
              src={tr.artwork}
              alt={`${tr.title} cover`}
              width={64}
              height={64}
              style={{ borderRadius: 8, objectFit: 'cover' }}
            />
            <div>
              <div style={{ fontWeight: 600 }}>{tr.title}</div>
              <div style={{ color: '#666', fontSize: 13 }}>{tr.artist}</div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                onClick={() => {
                  const queue: QueueItem[] = mixtape.tracks.map((t) => ({
                    track: t,
                    id: `q_${mixtape.id}_${t.id}`,
                    addedAt: new Date(),
                    source: 'suggestion',
                  }));
                  dispatch(setQueue({ queue, index: idx }));
                  dispatch(play());
                }}
                style={{
                  padding: '6px 10px',
                  borderRadius: 6,
                  border: '1px solid #1976d2',
                  background: '#fff',
                  color: '#1976d2',
                  cursor: 'pointer',
                }}
              >
                Play
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default MixtapeDetail;