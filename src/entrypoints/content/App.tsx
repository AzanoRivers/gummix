/**
 * Content App Component - Main UI overlay rendered on Pixels.xyz
 * @author AzanoRivers
 */
import { useState, useEffect, useRef } from 'react';
import { LogoGumix, ButtonRadial, ModalContext } from '@/components';
import { useWatchStorage, useShowNFTModal, useKeySubscription, useUserDataNFT } from '@/hooks';
import { DramaIcon, BackpackIcon, PaletteIcon } from 'lucide-react';

export function App() {
  // [STATES & HOOKS]
  const { storageValue } = useWatchStorage<boolean>('userActiveHud', false);
  const [showHud, setShowHud] = useState(storageValue);
  const [showRadialMenu, setShowRadialMenu] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);
  const { showModal, toggleModal } = useShowNFTModal();
  const { subscribe, unsubscribe } = useKeySubscription();
  const showModalRef = useRef(showModal);
  const showRadialMenuRef = useRef(showRadialMenu);
  const toggleModalRef = useRef(toggleModal);
  // [FUNCTIONS]
  const toggleHud = ({ card = "" }: { card?: string }) => {
    if (card === "playerNFT") {
      toggleModal();
    }
  };
  const { loading, data, error, refetch } = useUserDataNFT();
  // [EFFECTS]
  // Update HUD visibility when storage value changes
  useEffect(() => {
    setShowHud(storageValue);
  }, [storageValue]);
  // Subscribe to ESC key to close modal if open
  useEffect(() => {
    const escId = subscribe('ESC', (event) => {
      if (showModalRef.current) {
        event.stopPropagation();
        event.preventDefault();
        toggleModalRef.current();
      } else if (showRadialMenuRef.current) {
        setShowRadialMenu(false);
      }
    });
    return () => {
      unsubscribe(escId);
    };
  }, [subscribe, unsubscribe]);
  // Keep refs updated
  useEffect(() => {
    showModalRef.current = showModal;
    showRadialMenuRef.current = showRadialMenu;
    toggleModalRef.current = toggleModal;
  }, [showModal, showRadialMenu, toggleModal]);

  // [RENDER]  
  return (
    <>
      {showHud && (
        <div className="cursor-pixel-hand fixed bounce-in-delayed bottom-0 right-0 rounded-lg z-999 h-32 w-40 flex flex-col justify-end items-end pb-1 pr-1">
          <div className={
            `absolute bottom-0 right-0 w-40 h-40 rounded-tl-full border-2 transition-all duration-150 ease-out 
            ${showRadialMenu
              ? 'bg-gumix-pink-light/30 border-gumix-pink/50'
              : 'bg-gumix-pink-light/0 border-gumix-pink/0'
            }`
          }
            onMouseLeave={() => setShowRadialMenu(false)}>
            <ButtonRadial
              className={`w-11 h-11 top-[10%] right-[5%] ${showRadialMenu ? 'opacity-100' : 'opacity-0'}`}
              onClick={() => toggleHud({ card: "playerNFT" })}>
              <DramaIcon className='h-full w-full text-gumix-pink-light' />
            </ButtonRadial>

            <ButtonRadial
              className={`w-11 h-11 top-[40%] translate-y-[-40%] right-[55%] translate-x-[55%] ${showRadialMenu ? 'opacity-100' : 'opacity-0'}`}
              onClick={() => toggleHud({ card: "orange" })}>
              <PaletteIcon className='h-full w-full text-gumix-pink-light' />
            </ButtonRadial>
            <ButtonRadial
              className={`w-11 h-11 bottom-[5%] left-[10%] ${showRadialMenu ? 'opacity-100' : 'opacity-0'}`}
              onClick={() => toggleHud({ card: "yellow" })}>
              <BackpackIcon className='h-full w-full text-gumix-pink-light' />
            </ButtonRadial>

          </div>
          <div className='h-max w-max pr-4 pb-2' onMouseEnter={() => setShowRadialMenu(true)}>
            <LogoGumix size={45} link={false} className={showRadialMenu ? 'logo-glow' : ''} />
          </div>
        </div>
      )}
      {showModal && (
        <ModalContext 
          ref={modalRef} 
          nftData={data} 
          loading={loading} 
          error={error}
          onSelectNFT={(nft) => console.log('Selected NFT:', nft)}
          onClose={toggleModal}
        />
      )}
    </>
  );
}
