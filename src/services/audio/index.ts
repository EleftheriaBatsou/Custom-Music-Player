// Audio Infrastructure Foundation - Export Module
// FRD Section 2.1.1: Core Audio System

export { AudioContextManager, audioContextManager } from './AudioContext';
export { AudioSource } from './AudioSource';
export { AudioBufferManager, ConnectionMonitor } from './AudioBuffer';
export { AudioEngine, audioEngine } from './AudioEngine';
export { AudioFormatDetector } from './AudioSource';

// Re-export types for convenience
export type { AudioQuality } from '../../types';