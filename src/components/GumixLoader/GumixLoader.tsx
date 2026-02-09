import { useEffect, useRef } from 'react';
import './GumixLoader.css'
/**
*  Component GumixLoader - Reusable Loader for various uses
* @author AzanoRivers | GPT-5 mini | Claude Sonnete 4.5
* @param height - Height of the loader
* @param width - Width of the loader
* @param text - Text to display in the loader
* @param className - Additional class names for styling
* @example
* <GumixLoader text="Loading..." className="text-2xl" />
*/
export type GumixLoaderProps = {
    text?: string;
    className?: string;
};
export function GumixLoader({ text = 'Wait a Gumix', className = '', }: GumixLoaderProps) {
    const loaderRef = useRef<HTMLElement>(null);
    const style: any = {};
    // Force animation restart on mount
    useEffect(() => {
        if (!loaderRef.current) return;
        const element = loaderRef.current;
        // Force reflow to restart animations
        element.style.animation = 'none';
        element.offsetHeight; // Trigger reflow
        element.style.animation = '';
    }, []);

    return (
        <article ref={loaderRef} className={`loader-gumix ${className}`} style={style}>
            {text}
        </article>
    )
}