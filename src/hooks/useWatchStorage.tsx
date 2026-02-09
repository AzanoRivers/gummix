import { useEffect, useState } from 'react';
import { storage } from '@wxt-dev/storage';

/**
 * Hook to watch storage changes in real-time across extension contexts.
 * Automatically syncs when values change in popup, content scripts, or background.
 * 
 * @template TypeValue - Type of the stored value
 * @param key - Storage key (without 'local:' prefix)
 * @param defaultValue - Default value if key doesn't exist
 * @returns Object with { value, isLoading }
 * 
 * @example
 * // In content script - auto-updates when popup changes storage
 * const { value: isHudActive, isLoading } = useWatchStorage<boolean>('userActiveHud', false);
 * 
 * @example
 * // Watch theme changes across all contexts
 * const { storageValue: theme } = useWatchStorage<string>('userTheme', 'dark');
 * 
 * @author AzanoRivers | Claude Sonnet 4.5
 */
export function useWatchStorage<TypeValue = any>(
    key: string,
    defaultValue: TypeValue
) {
    // [STATES]
    const [storageValue, setStorageValue] = useState<TypeValue>(defaultValue);
    const [isLoading, setIsLoading] = useState<boolean>(true);

    // [EFFECTS]
    useEffect(() => {
        // Load initial value
        const loadInitialValue = async () => {
            try {
                const storedValue = await storage.getItem<TypeValue>(`local:${key}`);
                if (storedValue !== null) {
                    setStorageValue(storedValue);
                }
            } catch (error) {
                console.error(`Error loading initial value for key "${key}":`, error);
            } finally {
                setIsLoading(false);
            }
        };

        loadInitialValue();

        // Watch for changes
        const unwatch = storage.watch<TypeValue>(`local:${key}`, (newValue) => {
            if (newValue !== null) {
                setStorageValue(newValue);
            }
        });

        // Cleanup on unmount
        return () => {
            unwatch();
        };
    }, [key]);

    return {
        storageValue,
        isLoading
    };
}