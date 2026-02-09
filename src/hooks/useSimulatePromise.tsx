import { useCallback, useEffect, useRef, useState } from 'react';
// [TYPES]
type UseSimulatePromiseResult = {
    loading: boolean;
    success: boolean;
    error: Error | boolean;
    run: () => Promise<void>;
    reset: () => void;
};
/**
 * useSimulatePromise - Hook to simulate a promise with loading, success, and error states
 * @author AzanoRivers | (GPT-5 mini)
 * @description This hook simulates a promise that resolves after a specified delay.
 * @example 
 * const { loading, success, error, run, reset } = useSimulatePromise(2000);
 * useEffect(() => {
 *   run();
 * }, [run]);
 */
export function useSimulatePromise(delay = 3000): UseSimulatePromiseResult {
    // [STATES]
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState<Error | boolean>(false);
    const mountedRef = useRef(true);
    // [FUNCTIONS]
    const run = useCallback(async () => {
        setLoading(true);
        setSuccess(false);
        setError(false);
        try {
            await new Promise<void>((resolve) => {
                const t = setTimeout(() => {
                    resolve();
                }, delay);
                // if unmounted before timeout, clear it
                if (!mountedRef.current) clearTimeout(t);
            });

            if (!mountedRef.current) return;
            setSuccess(true);
        } catch (e) {
            if (!mountedRef.current) return;
            setError(e as Error);
        } finally {
            if (!mountedRef.current) return;
            setLoading(false);
        }
    }, [delay]);
    const reset = useCallback(() => {
        if (!mountedRef.current) return;
        setLoading(false);
        setSuccess(false);
        setError(false);
    }, []);
    // [EFFECTS]
    useEffect(() => {
        mountedRef.current = true;
        return () => {
            mountedRef.current = false;
        };
    }, []);
    // [HOOK RETURN]
    return { loading, success, error, run, reset };
}

