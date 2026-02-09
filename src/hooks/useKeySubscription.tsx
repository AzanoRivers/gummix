import { useEffect, useCallback, useRef, useState } from 'react';

/**
 * Key mapping for common keys to their event.key values
 */
const KEY_MAP = {
  ESC: 'Escape',
  ESCAPE: 'Escape',
  ENTER: 'Enter',
  SPACE: ' ',
  TAB: 'Tab',
  BACKSPACE: 'Backspace',
  DELETE: 'Delete',
  ARROW_UP: 'ArrowUp',
  ARROW_DOWN: 'ArrowDown',
  ARROW_LEFT: 'ArrowLeft',
  ARROW_RIGHT: 'ArrowRight',
} as const;

type KeyMapKeys = keyof typeof KEY_MAP;
type KeyType = KeyMapKeys | string;

interface KeySubscription {
  id: string;
  key: string;
  callback: (event: KeyboardEvent) => void;
  originalKey: KeyType;
}

/**
 * Custom hook to manage keyboard event subscriptions
 * Allows subscribing to keyboard events with callbacks and managing active subscriptions
 * @author AzanoRivers | Claude Sonnet 4.5
 * @example
 * // Basic usage: Subscribe and auto-cleanup
 * const { subscribe } = useKeySubscription();
 * 
 * useEffect(() => {
 *   const escId = subscribe('ESC', () => console.log('ESC pressed'));
 *   return () => unsubscribe(escId); // Auto cleanup on unmount
 * }, []);
 * 
 * @example
 * // Manual unsubscribe by ID
 * const { subscribe, unsubscribe } = useKeySubscription();
 * const [listenerId, setListenerId] = useState<string | null>(null);
 * 
 * const startListening = () => {
 *   const id = subscribe('ENTER', () => console.log('Enter pressed'));
 *   setListenerId(id);
 * };
 * 
 * const stopListening = () => {
 *   if (listenerId) {
 *     unsubscribe(listenerId);
 *     setListenerId(null);
 *   }
 * };
 * 
 * @example
 * // Unsubscribe all listeners for a specific key
 * const { subscribe, unsubscribeKey } = useKeySubscription();
 * 
 * subscribe('e', () => console.log('Handler 1'));
 * subscribe('e', () => console.log('Handler 2'));
 * subscribe('m', () => console.log('Handler M'));
 * 
 * unsubscribeKey('e'); // Removes both 'e' handlers, keeps 'm'
 * 
 * @example
 * // Clear all subscriptions at once
 * const { subscribe, clearAll, subscriptions } = useKeySubscription();
 * 
 * subscribe('ESC', () => console.log('ESC'));
 * subscribe('ENTER', () => console.log('ENTER'));
 * subscribe('e', () => console.log('E'));
 * 
 * console.log(subscriptions); // [{id: '...', key: 'ESC'}, {id: '...', key: 'ENTER'}, ...]
 * clearAll(); // Removes all listeners
 * 
 * @example
 * // Conditional subscription with preventDefault
 * const { subscribe } = useKeySubscription();
 * 
 * subscribe('SPACE', (event) => {
 *   event.preventDefault(); // Prevent page scroll
 *   console.log('Space pressed');
 * });
 */
export function useKeySubscription() {
  const [subscriptions, setSubscriptions] = useState<KeySubscription[]>([]);
  const subscriptionsRef = useRef<KeySubscription[]>([]);

  // Keep ref in sync with state
  useEffect(() => {
    subscriptionsRef.current = subscriptions;
  }, [subscriptions]);

  /**
   * Normalize key input to standard event.key value
   */
  const normalizeKey = useCallback((key: KeyType): string => {
    const upperKey = key.toUpperCase() as KeyMapKeys;
    return KEY_MAP[upperKey] ?? key;
  }, []);

  /**
   * Handle keyboard events
   */
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    const currentSubscriptions = subscriptionsRef.current;
    
    currentSubscriptions.forEach((sub) => {
      if (event.key === sub.key || event.key.toLowerCase() === sub.key.toLowerCase()) {
        sub.callback(event);
      }
    });
  }, []);

  /**
   * Subscribe to a keyboard event
   * @param key - The key to listen for (e.g., 'ESC', 'ENTER', 'e', 'm')
   * @param callback - Function to call when key is pressed
   * @returns Subscription ID for unsubscribing
   */
  const subscribe = useCallback((key: KeyType, callback: (event: KeyboardEvent) => void): string => {
    const normalizedKey = normalizeKey(key);
    const id = `${normalizedKey}-${Date.now()}-${Math.random()}`;
    
    const subscription: KeySubscription = {
      id,
      key: normalizedKey,
      callback,
      originalKey: key,
    };

    setSubscriptions((prev) => [...prev, subscription]);
    return id;
  }, [normalizeKey]);

  /**
   * Unsubscribe from a keyboard event
   * @param id - Subscription ID returned from subscribe
   */
  const unsubscribe = useCallback((id: string) => {
    setSubscriptions((prev) => prev.filter((sub) => sub.id !== id));
  }, []);

  /**
   * Unsubscribe all events for a specific key
   * @param key - The key to unsubscribe all listeners from
   */
  const unsubscribeKey = useCallback((key: KeyType) => {
    const normalizedKey = normalizeKey(key);
    setSubscriptions((prev) => prev.filter((sub) => sub.key !== normalizedKey));
  }, [normalizeKey]);

  /**
   * Clear all subscriptions
   */
  const clearAll = useCallback(() => {
    setSubscriptions([]);
  }, []);

  // Set up and clean up keyboard event listener
  // Use capture phase to intercept events before other handlers
  useEffect(() => {
    if (subscriptions.length === 0) return;
    document.addEventListener('keydown', handleKeyDown, true);
    return () => {
      document.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [subscriptions.length, handleKeyDown]);

  return {
    subscribe,
    unsubscribe,
    unsubscribeKey,
    clearAll,
    subscriptions: subscriptions.map(({ id, originalKey }) => ({ id, key: originalKey })),
  };
}
