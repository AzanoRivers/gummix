import { useEffect, useState } from 'react';

/**
 * Custom hook to observe DOM element changes using MutationObserver
 * Watches for element appearance and DOM mutations to apply persistent behavor
 * @author AzanoRivers | Claude Sonnet 4.5
 * @param selector - CSS selector for the target element (ID, class, or any valid CSS selector)
 * @param callback - Function to execute when element is found or mutated
 * @param contains - Optional text string to filter elements by their text content
 * @example
 * // Using with ID and callback
 * useElementObserver('#room-layout', (element) => {
 *   element.style.opacity = '0';
 * });
 * 
 * @example
 * // Using with class and destructured states
 * const { element, isVisible } = useElementObserver('.game-container');
 * if (isVisible) {
 *   console.log('Element found!', element);
 * }
 * 
 * @example
 * // Using with contains to filter by text content
 * const { element, isVisible } = useElementObserver(
 *   'button[class^="commons_pushbutton"]',
 *   (el) => el.click(),
 *   'NFT'
 * );
 * 
 * @example
 * // full usage with callback and states
 * const { element, isVisible } = useElementObserver('#room-layout', (el) => {
 *   el.style.opacity = '0';
 *   el.style.pointerEvents = 'auto';
 * });
 */
export function useElementObserver(
  selector: string,
  callback?: (element: HTMLElement) => void,
  contains?: string
) {
  const [element, setElement] = useState<HTMLElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const applyCallback = (el: HTMLElement) => {
      setElement(el);
      setIsVisible(true);
      if (callback) callback(el);
    };

    // Function to find element with optional text filter
    const findElement = (): HTMLElement | null => {
      if (!contains) {
        // No text filter, use standard querySelector
        return document.querySelector(selector) as HTMLElement;
      }

      // With text filter, search through all matching elements
      const elements = document.querySelectorAll(selector);
      for (const el of elements) {
        if (el.textContent?.includes(contains)) {
          return el as HTMLElement;
        }
      }
      return null;
    };

    // Check if element already exists
    const targetElement = findElement();
    if (targetElement) {
      applyCallback(targetElement);
    }

    // Observer to detect when element appears or changes
    const observer = new MutationObserver(() => {
      const el = findElement();
      if (el) {
        applyCallback(el);
      }
    });

    // Watch entire document for changes
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
    });

    return () => observer.disconnect();
  }, [selector, callback, contains]);

  return { element, isVisible };
}
