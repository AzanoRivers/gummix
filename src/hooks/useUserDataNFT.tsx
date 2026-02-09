import { useState, useEffect, useCallback } from 'react';
import { useElementObserver } from './useElementObserver';

interface NFTData {
  url: string;
  name: string;
}

interface UseUserDataNFTReturn {
  loading: boolean;
  data: NFTData[];
  error: string | null;
  refetch: () => void;
}

/**
 * Custom hook to extract user NFT data from Pixel's NFT modal
 * Watches for the MuiBox-root container and extracts NFT image URLs and names
 * @author AzanoRivers | Claude Sonnet 4.5
 * @returns Object containing loading state, NFT data array, error state, and refetch function
 * @example
 * const { loading, data, error, refetch } = useUserDataNFT();
 * 
 * if (loading) return <div>Loading NFTs...</div>;
 * if (error) return <div>Error: {error}</div>;
 * 
 * return (
 *   <div>
 *     {data.map((nft, index) => (
 *       <div key={index}>
 *         <img src={nft.url} alt={nft.name} />
 *         <h3>{nft.name}</h3>
 *       </div>
 *     ))}
 *   </div>
 * );
 */
export function useUserDataNFT(): UseUserDataNFTReturn {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<NFTData[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Observe the MuiBox-root container
  const { element: nftContainer, isVisible } = useElementObserver('div[class^="MuiBox-root"]');

  /**
   * Extract URL from background style property
   * Handles format: url("//domain.com/path") or url('//domain.com/path')
   */
  const extractUrlFromStyle = useCallback((styleValue: string): string | null => {
    const urlMatch = styleValue.match(/url\(['"]?([^'"]+)['"]?\)/);
    if (urlMatch && urlMatch[1]) {
      // Add https: protocol if missing
      const url = urlMatch[1];
      return url.startsWith('//') ? `https:${url}` : url;
    }
    return null;
  }, []);

  /**
   * Parse NFT data from the container element
   */
  const parseNFTData = useCallback((container: HTMLElement): NFTData[] => {
    try {
      const nftList: NFTData[] = [];
      
      // Find all clickable NFT cards
      const clickableElements = container.querySelectorAll('.clickable');
      
      clickableElements.forEach((clickableEl) => {
        try {
          // Navigate to the div with background image (2nd child, 1st child of 1st child)
          const firstChild = clickableEl.querySelector('div');
          if (!firstChild) return;
          
          const secondChild = firstChild.querySelector('div');
          if (!secondChild) return;
          
          // Extract URL from background style
          const backgroundStyle = secondChild.getAttribute('style');
          if (!backgroundStyle) return;
          
          const url = extractUrlFromStyle(backgroundStyle);
          if (!url) return;
          
          // Find h3 element with the name
          const h3Element = clickableEl.querySelector('h3');
          const name = h3Element?.textContent?.trim() || 'Unknown NFT';
          
          nftList.push({ url, name });
        } catch (err) {
          console.warn('Error parsing individual NFT element:', err);
        }
      });
      
      return nftList;
    } catch (err) {
      console.error('Failed to parse NFT data:', err);
      return [];
    }
  }, [extractUrlFromStyle]);

  /**
   * Refetch NFT data from the DOM
   */
  const refetch = useCallback(() => {
    if (!nftContainer) {
      setError('NFT container not found');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const nftData = parseNFTData(nftContainer);
      setData(nftData);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error occurred');
      setData([]);
    } finally {
      setLoading(false);
    }
  }, [nftContainer, parseNFTData]);

  // Auto-fetch when container becomes visible
  useEffect(() => {
    if (isVisible && nftContainer) {
      // Small delay to ensure DOM is fully rendered
      const timeout = setTimeout(() => {
        refetch();
      }, 100);

      return () => clearTimeout(timeout);
    }
  }, [isVisible, nftContainer, refetch]);

  return {
    loading,
    data,
    error,
    refetch,
  };
}
