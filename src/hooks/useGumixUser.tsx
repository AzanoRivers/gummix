import { useContext } from 'react';
import { GumixContext } from '@/context/GumixContext';

/**
 * Hook to update user data in Gumix context.
 * 
 * @returns Object with {userData, setUserData}
 * 
 * @example
 * const { userData, setUserData } = useGumixUser();
 * 
 * // Update user data
 * setUserData({ name: 'John', age: 30 });
 * 
 * // Access current user data
 * console.log(userData);
 * 
 * @author AzanoRivers | Claude Sonnet 4.5
 */
export function useGumixUser() {
    const { userData, setUserData } = useContext(GumixContext);

    if (!setUserData) {
        throw new Error('useGumixUser must be used within GumixProvider');
    }

    return {
        userData,
        setUserData
    };
}
