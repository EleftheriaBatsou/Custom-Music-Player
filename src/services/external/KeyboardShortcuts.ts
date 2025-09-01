// Keyboard Shortcuts Integration - FRD REQ-EXT-004
import type { Track } from '../../types';
interface ShortcutAction {
  keys: string[];
  description: string;
  action: () => void;
  global?: boolean;
  preventDefault?: boolean;
}

interface ShortcutCallbacks {
  play: () => void;
  pause: () => void;
  togglePlayPause: () => void;
  previousTrack: () => void;
  nextTrack: () => void;
  volumeUp: () => void;
  volumeDown: () => void;
  mute: () => void;
  seekForward: () => void;
  seekBackward: () => void;
  toggleShuffle: () => void;
  toggleRepeat: () => void;
  openSearch: () => void;
  closeModal: () => void;
  toggleQueue: () => void;
  toggleFullscreen: () => void;
}

export class KeyboardShortcuts {
  private shortcuts: Map<string, ShortcutAction> = new Map();
  private callbacks: Partial<ShortcutCallbacks> = {};
  private isEnabled: boolean = true;
  private activeModifiers: Set<string> = new Set();
  private currentTrack: Track | null = null;

  constructor() {
    this.setupDefaultShortcuts();
    this.bindEventListeners();
  }

  private setupDefaultShortcuts(): void {
    const defaultShortcuts: Array<Omit<ShortcutAction, 'action'> & { callback: keyof ShortcutCallbacks }> = [
      // Playback controls
      { keys: ['Space'], description: 'Play/Pause', callback: 'togglePlayPause', global: true, preventDefault: true },
      { keys: ['k'], description: 'Play/Pause', callback: 'togglePlayPause', global: true },
      { keys: ['j'], description: 'Previous track', callback: 'previousTrack', global: true },
      { keys: ['l'], description: 'Next track', callback: 'nextTrack', global: true },
      { keys: ['ArrowLeft'], description: 'Seek backward', callback: 'seekBackward', global: true },
      { keys: ['ArrowRight'], description: 'Seek forward', callback: 'seekForward', global: true },
      
      // Volume controls
      { keys: ['ArrowUp'], description: 'Volume up', callback: 'volumeUp', global: true, preventDefault: true },
      { keys: ['ArrowDown'], description: 'Volume down', callback: 'volumeDown', global: true, preventDefault: true },
      { keys: ['m'], description: 'Mute/Unmute', callback: 'mute', global: true },
      
      // Queue and playlist controls
      { keys: ['s'], description: 'Toggle shuffle', callback: 'toggleShuffle', global: true },
      { keys: ['r'], description: 'Toggle repeat', callback: 'toggleRepeat', global: true },
      { keys: ['q'], description: 'Toggle queue', callback: 'toggleQueue', global: true },
      
      // Navigation
      { keys: ['/', 'Ctrl+f'], description: 'Open search', callback: 'openSearch', global: true, preventDefault: true },
      { keys: ['Escape'], description: 'Close modal/search', callback: 'closeModal', global: true },
      { keys: ['f'], description: 'Toggle fullscreen', callback: 'toggleFullscreen', global: true },
    ];

    defaultShortcuts.forEach(shortcut => {
      const action: ShortcutAction = {
        ...shortcut,
        action: () => this.callbacks[shortcut.callback]?.(),
      };
      
      shortcut.keys.forEach(key => {
        this.shortcuts.set(this.normalizeKey(key), action);
      });
    });
  }

  private bindEventListeners(): void {
    document.addEventListener('keydown', this.handleKeyDown.bind(this), true);
    document.addEventListener('keyup', this.handleKeyUp.bind(this), true);
    
    // Handle window focus events
    window.addEventListener('blur', () => {
      this.activeModifiers.clear();
    });
  }

  private handleKeyDown(event: KeyboardEvent): void {
    if (!this.isEnabled) return;

    // Track modifier keys
    if (event.ctrlKey) this.activeModifiers.add('Ctrl');
    if (event.altKey) this.activeModifiers.add('Alt');
    if (event.shiftKey) this.activeModifiers.add('Shift');
    if (event.metaKey) this.activeModifiers.add('Meta');

    // Build key combination
    const keyCombo = this.buildKeyCombo(event);
    const shortcut = this.shortcuts.get(keyCombo);

    if (shortcut) {
      // Check if we should handle this shortcut
      if (this.shouldHandleShortcut(event, shortcut)) {
        if (shortcut.preventDefault) {
          event.preventDefault();
          event.stopPropagation();
        }
        
        try {
          shortcut.action();
        } catch (error) {
          console.error('Shortcut action failed:', error);
        }
      }
    }
  }

  private handleKeyUp(event: KeyboardEvent): void {
    // Clear modifier keys
    if (!event.ctrlKey) this.activeModifiers.delete('Ctrl');
    if (!event.altKey) this.activeModifiers.delete('Alt');
    if (!event.shiftKey) this.activeModifiers.delete('Shift');
    if (!event.metaKey) this.activeModifiers.delete('Meta');
  }

  private buildKeyCombo(event: KeyboardEvent): string {
    const parts: string[] = [];
    
    if (event.ctrlKey) parts.push('Ctrl');
    if (event.altKey) parts.push('Alt');
    if (event.shiftKey) parts.push('Shift');
    if (event.metaKey) parts.push('Meta');
    
    parts.push(event.key);
    
    return parts.join('+');
  }

  private normalizeKey(key: string): string {
    // Normalize key combinations
    const parts = key.split('+').map(part => part.trim());
    const modifiers = ['Ctrl', 'Alt', 'Shift', 'Meta'].filter(mod => parts.includes(mod));
    const mainKey = parts.find(part => !['Ctrl', 'Alt', 'Shift', 'Meta'].includes(part)) || '';
    
    return [...modifiers, mainKey].join('+');
  }

  private shouldHandleShortcut(event: KeyboardEvent, shortcut: ShortcutAction): boolean {
    // Don't handle shortcuts when typing in input fields
    const target = event.target as HTMLElement;
    const isInputField = target.tagName === 'INPUT' || 
                        target.tagName === 'TEXTAREA' || 
                        target.contentEditable === 'true';

    if (isInputField && !shortcut.global) {
      return false;
    }

    // Handle global shortcuts even in input fields for media controls
    if (shortcut.global && isInputField) {
      const allowedGlobalKeys = ['Space', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
      const keyWithoutModifiers = event.key;
      return allowedGlobalKeys.includes(keyWithoutModifiers);
    }

    return true;
  }

  // Register callbacks
  setCallbacks(callbacks: Partial<ShortcutCallbacks>): void {
    this.callbacks = { ...this.callbacks, ...callbacks };
  }

  // Custom shortcut registration
  addShortcut(
    keys: string[], 
    description: string, 
    action: () => void, 
    options: { global?: boolean; preventDefault?: boolean } = {}
  ): void {
    const shortcut: ShortcutAction = {
      keys,
      description,
      action,
      global: options.global || false,
      preventDefault: options.preventDefault || false,
    };

    keys.forEach(key => {
      this.shortcuts.set(this.normalizeKey(key), shortcut);
    });
  }

  removeShortcut(key: string): void {
    this.shortcuts.delete(this.normalizeKey(key));
  }

  // Enable/disable shortcuts
  enable(): void {
    this.isEnabled = true;
  }

  disable(): void {
    this.isEnabled = false;
  }

  isShortcutsEnabled(): boolean {
    return this.isEnabled;
  }

  // Get all registered shortcuts for help display
  getAllShortcuts(): Array<{ keys: string[]; description: string; global: boolean }> {
    const shortcutList: Array<{ keys: string[]; description: string; global: boolean }> = [];
    const seen = new Set<string>();

    this.shortcuts.forEach(shortcut => {
      const key = shortcut.description;
      if (!seen.has(key)) {
        seen.add(key);
        shortcutList.push({
          keys: shortcut.keys,
          description: shortcut.description,
          global: shortcut.global || false,
        });
      }
    });

    return shortcutList.sort((a, b) => a.description.localeCompare(b.description));
  }

  // Shortcut categories for help UI
  getShortcutsByCategory(): Record<string, Array<{ keys: string[]; description: string }>> {
    const shortcuts = this.getAllShortcuts();
    
    return {
      'Playback': shortcuts.filter(s => 
        ['Play/Pause', 'Previous track', 'Next track', 'Seek backward', 'Seek forward'].includes(s.description)
      ),
      'Volume': shortcuts.filter(s => 
        ['Volume up', 'Volume down', 'Mute/Unmute'].includes(s.description)
      ),
      'Queue': shortcuts.filter(s => 
        ['Toggle shuffle', 'Toggle repeat', 'Toggle queue'].includes(s.description)
      ),
      'Navigation': shortcuts.filter(s => 
        ['Open search', 'Close modal/search', 'Toggle fullscreen'].includes(s.description)
      ),
    };
  }

  // Update current track for context-aware shortcuts
  updateCurrentTrack(track: Track | null): void {
    this.currentTrack = track;
  }

  getCurrentTrack(): Track | null {
    return this.currentTrack;
  }

  // Cleanup
  dispose(): void {
    document.removeEventListener('keydown', this.handleKeyDown.bind(this), true);
    document.removeEventListener('keyup', this.handleKeyUp.bind(this), true);
    this.shortcuts.clear();
    this.callbacks = {};
  }
}