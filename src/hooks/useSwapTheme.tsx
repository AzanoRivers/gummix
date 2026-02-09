import { useContext } from 'react';
import { GumixContextType } from '@/types/GumixContext';
import { GumixContext } from '@/context/GumixContext';
import { useLocalStorage } from './useLocalStorage';
/**
 * Custom hook for Swap theme management.
 * @example
 * const { swapTheme, currentTheme } = useSwapTheme();
 * @author AzanoRivers | Claude Sonnet 4.5
 */
export function useSwapTheme() {
    const { theme, setTheme } = useContext<GumixContextType>(GumixContext);
    const { setValue: setThemeStorage } = useLocalStorage<string>('userTheme', 'dark');
    /**
     * swapTheme - Function to swap between light and dark themes.
     * @param userSelection 'light' | 'dark'
     */
    const swapTheme = async (userSelection: 'light' | 'dark') => {
        document.startViewTransition(() => {
            setTheme(userSelection);
            if (userSelection === 'dark') {
                document.documentElement.classList.add('dark');
            } else {
                document.documentElement.classList.remove('dark');
            }
        });
        // Save to storage
        await setThemeStorage(userSelection);
    };
    
    return { swapTheme, currentTheme: theme };
}