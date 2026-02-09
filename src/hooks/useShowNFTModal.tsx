import { useState, useEffect, useRef } from 'react';
import { useElementObserver } from './useElementObserver';

/**
 * Custom hook to manage NFT modal display and Pixel HUD interaction
 * Handles the sequence of opening/closing the NFT modal and hiding old Pixel UI
 * @author AzanoRivers | Claude Sonnet 4.5
 * @returns Object containing modal state and toggle function
 */
export function useShowNFTModal() {
    // [STATES & HOOKS]
    const [showModal, setShowModal] = useState(false);
    const [isProcessOpening, setIsProcessOpening] = useState(false);
    const showModalRef = useRef(showModal);
    // Observe Pixel HUD elements
    const { element: pixelHudPlayer } = useElementObserver('[aria-label="Player"]');
    const { element: pixelButtonNFTSelector, isVisible: isPixelButtonNFTSelectorVisible } = useElementObserver(
        'button[class^="commons_pushbutton__"]',
        undefined,
        'NFT'
    );
    const { element: oldHudNftContainer } = useElementObserver('div[class^="commons_uikit"]', (el) => {
        // Hide old Pixel UI when modal is open
        el.style.opacity = showModalRef.current ? '0' : '100';
    });
    // [EFFECTS]
    // Sequence to open the modal: wait for the NFT button to be visible
    useEffect(() => {
        if (isProcessOpening && isPixelButtonNFTSelectorVisible && pixelButtonNFTSelector) {
            // Small delay to ensure the button is clickable
            const timeout = setTimeout(() => {
                pixelButtonNFTSelector.click();
                setIsProcessOpening(false);
            }, 100);
            return () => clearTimeout(timeout);
        }
    }, [isProcessOpening, isPixelButtonNFTSelectorVisible, pixelButtonNFTSelector]);
    // Toggle modal function
    const toggleModal = () => {
        if (showModal) {
            // Close modal: hide modal and close Pixel HUD
            setShowModal(false);
            setIsProcessOpening(false);
            // Restore opacity to Pixel HUD elements
            if (oldHudNftContainer) oldHudNftContainer.style.opacity = '100';
            if (pixelHudPlayer) {
                // Click twice to close
                pixelHudPlayer.parentElement?.click();
                pixelHudPlayer.parentElement?.click();
            }
        } else {
            // Open modal: start sequence and show modal immediately
            if (pixelHudPlayer && !isProcessOpening) {
                setShowModal(true); // Show modal UI first
                setIsProcessOpening(true);
                pixelHudPlayer.parentElement?.click();
            }
        }
    };
    // Keep ref updated with current modal state for callbacks
    useEffect(() => {
        showModalRef.current = showModal;
    }, [showModal]);

    return {
        showModal,
        toggleModal,
        isProcessOpening,
    };
}
