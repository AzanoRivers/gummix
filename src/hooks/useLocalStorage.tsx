import { useState, useEffect } from 'react';
import { storage } from '@wxt-dev/storage';

/**
 * Return type for useLocalStorage hook
 */
export interface UseLocalStorageReturn<TypeValue> {
    storedValue: TypeValue;
    setValue: (value: TypeValue | ((val: TypeValue) => TypeValue)) => Promise<void>;
    isLoading: boolean;
    getStorageValue: {
        <TypeValue>(key: string): Promise<TypeValue | null>;
        <TypeData extends Record<string, any>>(keys: string[]): Promise<TypeData>;
    };
}
/**
 * Custom hook for managing Chrome extension storage with React state synchronization.
 * 
 * @template TypeValue - Data type to store (string, number, object, array, etc.)
 * @param key - Unique identifier for the value in storage (without 'local:' prefix)
 * @param initValue - Initial value if nothing is saved
 * @returns Object with {storedValue, setValue, isLoading, getStorageValue}
 * 
 * @example
 * // Use only what you need
 * const { storedValue: theme, setValue: setTheme } = useLocalStorage<string>('userTheme', 'dark');
 * const { setValue: setTheme } = useLocalStorage<string>('userTheme', 'dark');
 * const { getStorageValue } = useLocalStorage<string>('userTheme', 'dark');
 * await setTheme('light'); // Automatically saves to storage
 * 
 * // Get single value with type
 * const activeHud = await getStorageValue<boolean>('userActiveHud'); // boolean | null
 * 
 * // Get multiple values with full type safety
 * const data = await getStorageValue<{
 *   userTheme: string;
 *   userActiveHud: boolean;
 *   userName: string;
 * }>(['userTheme', 'userActiveHud', 'userName']);
 * // data.userTheme is string ✅
 * // data.userActiveHud is boolean ✅
 * 
 * @author AzanoRivers | Claude Sonnet 4.5
 */
export function useLocalStorage<TypeValue>(key: string, initValue: TypeValue): UseLocalStorageReturn<TypeValue> {
    // [STATES]
    const [storedValue, setStoredValue] = useState<TypeValue>(initValue);
    const [isLoading, setIsLoading] = useState(true);
    // [EFFECTS]
    useEffect(() => {
        const loadValue = async () => {
            try {
                const item = await storage.getItem<TypeValue>(`local:${key}`);
                if (item !== null) {
                    setStoredValue(item);
                }
            } catch (error) {
                console.error('Error loading from storage:', error);
            } finally {
                setIsLoading(false);
            }
        };
        loadValue();
    }, [key]);
    // [FUNCTIONS]
    /**
     * Setter function that saves value to storage.
     * Supports two usage patterns (same as useState):
     * 
     * @example
     * // Pattern 1: Direct value
     * await setTheme('light');
     * 
     * @example
     * // Pattern 2: Updater function (receives previous value)
     * await setTheme(prev => prev === 'dark' ? 'light' : 'dark');
     */
    const setValue = async (value: TypeValue | ((val: TypeValue) => TypeValue)) => {
        try {
            setIsLoading(true);
            // Allow value to be a function so we have the same API as useState 
            const valueToStore = value instanceof Function ? value(storedValue) : value;
            setStoredValue(valueToStore);
            await storage.setItem(`local:${key}`, valueToStore);
        } catch (error) {
            console.error('Error saving to storage:', error);
        } finally {
            setIsLoading(false);
        }
    };

    /**
     * Gets one or multiple values from storage with full type safety.
     * 
     * @template TypeValue - Type of the value when fetching a single key
     * @template TypeData - Type of the data object when fetching multiple keys (e.g., { key1: type1, key2: type2 })
     * @param keyOrKeys - Single key string or array of keys (without 'local:' prefix)
     * @returns Typed value for single key, or typed object for multiple keys
     * 
     * @example
     * // Single key - specify type
     * const activeHud = await getStorageValue<boolean>('userActiveHud');
     * // activeHud is boolean | null ✅
     * 
     * @example
     * // Multiple keys - specify data structure
     * const data = await getStorageValue<{
     *   userTheme: string;
     *   userActiveHud: boolean;
     * }>(['userTheme', 'userActiveHud']);
     * // data.userTheme is string ✅
     * // data.userActiveHud is boolean ✅
     */
    const getStorageValue = async <TypeValue = any>(keyOrKeys: string | string[]): Promise<TypeValue | null> => {
        try {
            // Single key case
            if (typeof keyOrKeys === 'string') {
                return await storage.getItem<TypeValue>(`local:${keyOrKeys}`);
            }
            
            // Multiple keys case - use bulk operation
            const keys = keyOrKeys.map(k => ({ key: `local:${k}` as `local:${string}` }));
            const results = await storage.getItems(keys);
            
            // Transform results to clean object
            // storage.getItems returns an array-like object, need to iterate properly
            const cleanResults: Record<string, any> = {};
            
            // Handle both array format and object format
            if (Array.isArray(results)) {
                // Array format: [{key: 'local:key1', value: val1}, ...]
                for (const item of results) {
                    const cleanKey = item.key.replace(/^local:/, '');
                    cleanResults[cleanKey] = item.value;
                }
            } else {
                // Object format: {'local:key1': val1, ...}
                for (const [key, value] of Object.entries(results)) {
                    const cleanKey = key.replace(/^local:/, '');
                    cleanResults[cleanKey] = value;
                }
            }
            
            return cleanResults as TypeValue;
        } catch (error) {
            console.error('Error getting storage value(s):', error);
            return typeof keyOrKeys === 'string' ? null : ({} as TypeValue);
        }
    };

    return {
        storedValue,
        setValue,
        isLoading,
        getStorageValue
    };
}