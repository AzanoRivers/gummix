import { useState } from 'react';
import './ModalContext.css';

interface NFTData {
  url: string;
  name: string;
}

interface ModalContextProps extends React.ComponentPropsWithRef<'div'> {
  children?: React.ReactNode;
  nftData?: NFTData[];
  loading?: boolean;
  error?: string | null;
  onSelectNFT?: (nft: NFTData) => void;
  onClose?: () => void;
}

/**
 * ModalContext Component - NFT Gallery Modal
 * Displays user NFTs in a 5-column grid with hover interactions
 * @extends React.ComponentPropsWithRef<'div'>
 * @author AzanoRivers
 * @example
 * <ModalContext nftData={data} loading={loading} error={error} />
 */
export function ModalContext({ 
  className = "", 
  children, 
  nftData = [], 
  loading = false, 
  error = null,
  onSelectNFT,
  onClose,
  ref, 
  ...rest 
}: ModalContextProps) {
  // State to track favorite NFTs
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [animatingHearts, setAnimatingHearts] = useState<Set<string>>(new Set());

  // Toggle favorite status
  const toggleFavorite = (nftUrl: string, event: React.MouseEvent) => {
    event.stopPropagation(); // Prevent card click
    
    const target = event.currentTarget as HTMLElement;
    const isFavorite = favorites.has(nftUrl);
    
    setFavorites(prev => {
      const newFavorites = new Set(prev);
      if (newFavorites.has(nftUrl)) {
        newFavorites.delete(nftUrl);
      } else {
        newFavorites.add(nftUrl);
        // Trigger animation only when adding to favorites
        setAnimatingHearts(prev => new Set(prev).add(nftUrl));
        setTimeout(() => {
          setAnimatingHearts(prev => {
            const newSet = new Set(prev);
            newSet.delete(nftUrl);
            return newSet;
          });
        }, 400);
        
        // Create sparkle effect
        if (target) {
          createSparkles(target);
        }
      }
      return newFavorites;
    });
  };

  // Create sparkle particles
  const createSparkles = (element: HTMLElement) => {
    if (!element) return;
    
    const rect = element.getBoundingClientRect();
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    for (let i = 0; i < 6; i++) {
      const sparkle = document.createElement('div');
      sparkle.className = 'heart-sparkle';
      
      const angle = (i * 60) * (Math.PI / 180);
      const distance = 20 + Math.random() * 10;
      const tx = Math.cos(angle) * distance;
      const ty = Math.sin(angle) * distance;
      
      sparkle.style.setProperty('--tx', `${tx}px`);
      sparkle.style.setProperty('--ty', `${ty}px`);
      sparkle.style.left = `${centerX}px`;
      sparkle.style.top = `${centerY}px`;
      
      element.appendChild(sparkle);
      
      setTimeout(() => sparkle.remove(), 600);
    }
  };

  // Extract number from NFT name (e.g., "#1234" or "Name #1234")
  const extractNFTNumber = (name: string): string | null => {
    const match = name.match(/#(\d+)/);
    return match ? match[1] : null;
  };

  // Get NFT name without the number
  const getCleanName = (name: string): string => {
    return name.replace(/#\d+/, '').trim();
  };

  return (
    <div 
      ref={ref} 
      className={`cursor-pixel-hand fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-9999 w-[70vw] h-[90vh] bg-pixel-darkblue rounded-lg overflow-hidden flex flex-col pb-8 ${className}`} 
      {...rest}>
      
      {/* Header Section */}
      <div className="header-section relative flex flex-col items-center pt-4 pb-2 px-8 space-y-2">
        {/* Close Button */}
        {onClose && (
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 bg-black/40 hover:bg-black/60 rounded-full p-3 transition-colors group"
            aria-label="Close modal"
          >
            <svg className="w-6 h-6 text-pixel-yellow group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
        
        {/* Main Title */}
        <div className="text-center">
          <div className="relative">
            <h2 className="text-pixel-yellow text-2xl font-bold tracking-widest">
              SELECT YOUR NFT
            </h2>
            <div className="absolute left-1/2 -translate-x-1/2 -bottom-1 w-40 h-0.5 bg-pixel-yellow"></div>
          </div>
        </div>

        {/* Collections Selector */}
        <div className="w-full max-w-2xl">
          <div className="relative border-2 border-pixel-yellow/30 rounded bg-transparent px-3 py-2 flex items-center justify-between hover:border-pixel-yellow/60 transition-colors">
            <span className="text-pixel-yellow/60 text-xs font-bold tracking-wider uppercase">
              Collections
            </span>
            <div className="flex items-center gap-2">
              <span className="text-pixel-yellow text-base font-bold">19</span>
              <svg className="w-3 h-3 text-pixel-yellow" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
        </div>

        {/* Subtitle */}
        <h3 className="text-pixel-yellow text-base font-bold tracking-widest pt-1">
          MY FAVORITE NFTS
        </h3>
      </div>
      
      {/* Content Area */}
      <div className="relative flex-1 overflow-y-auto px-8">
        {/* Fade gradient at top affecting images */}
        <div className="sticky -top-4 left-0 right-0 h-12 bg-linear-to-b from-pixel-darkblue from-0% via-pixel-darkblue/80 via-50% to-pixel-darkblue/0 to-100% pointer-events-none z-10 -mb-12"></div>
        {loading && (
          <div className="flex items-center justify-center h-full">
            <span className="text-white text-2xl">Loading NFTs...</span>
          </div>
        )}
        
        {error && (
          <div className="flex items-center justify-center h-full">
            <span className="text-red-400 text-xl">Error: {error}</span>
          </div>
        )}
        
        {!loading && !error && nftData.length === 0 && children}
        
        {!loading && !error && nftData.length > 0 && (
          <div className="grid grid-cols-5 gap-4 auto-rows-max pt-4">
            {nftData.map((nft, index) => {
              const nftNumber = extractNFTNumber(nft.name);
              const cleanName = getCleanName(nft.name);
              
              return (
                <div 
                  key={index} 
                  className="nft-card relative group max-w-45"
                  onClick={() => onSelectNFT?.(nft)}
                >
                  {/* NFT Image Container */}
                  <div className="relative bg-white/90 rounded-lg overflow-hidden aspect-square">
                    {/* NFT Number Badge */}
                    <div className="absolute top-2 left-2 z-10 bg-pixel-darkblue rounded-full px-2 py-1 min-w-8 flex items-center justify-center">
                      <span className="text-pixel-yellow text-xs font-bold">
                        {nftNumber ? `#${nftNumber}` : 'Unique'}
                      </span>
                    </div>
                    
                    {/* Favorite Heart Button */}
                    <div 
                      className="absolute top-2 right-2 z-10 bg-pixel-darkblue rounded-full p-1.5 hover:scale-110 transition-all group-heart"
                      onClick={(e) => toggleFavorite(nft.url, e)}
                    >
                      <svg 
                        className={`w-4 h-4 transition-all ${
                          favorites.has(nft.url) 
                            ? 'text-pixel-yellow fill-pixel-yellow' 
                            : 'text-pixel-yellow/60 hover:text-pixel-yellow hover:fill-pixel-yellow fill-none'
                        } ${
                          animatingHearts.has(nft.url) ? 'heart-favorite' : ''
                        }`} 
                        stroke="currentColor" 
                        viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                      </svg>
                    </div>
                    
                    <div 
                      className="w-full h-full bg-cover bg-center bg-no-repeat"
                      style={{ backgroundImage: `url(${nft.url})` }}
                    >
                      {/* Gradient Overlay */}
                      <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/50 to-transparent" />
                      
                      {/* Hover Overlay */}
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all duration-200" />
                      
                      {/* NFT Name Bar */}
                      <div className="absolute bottom-0 left-0 right-0 bg-black/70 px-2 py-1.5">
                        <h3 className="text-white text-xs font-bold line-clamp-2">
                          {cleanName || nft.name}
                        </h3>
                      </div>
                      
                      {/* SELECT AVATAR Button - Visible on hover */}
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                        <button className="bg-pixel-yellow text-black font-bold px-4 py-2 text-xs uppercase tracking-wider hover:scale-105 transition-transform rounded border-2 border-pixel-darkblue">
                          Select Avatar
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      
      {/* Reload Button - Fixed at bottom */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-50">
        <button className="bg-pixel-yellow text-black font-bold px-8 py-3 text-sm uppercase tracking-wider hover:scale-105 transition-transform rounded border-2 border-pixel-darkblue shadow-lg">
          Reload
        </button>
      </div>
    </div>
  );
}