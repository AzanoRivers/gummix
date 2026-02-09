import { useEffect, useState, useRef } from 'react';
import { useGumixUser } from '@/hooks';
import { GumixContextType } from '@/types/GumixContext';
interface CardSwapProps {
  on?: string;
  off?: string;
  onFunction?: () => Promise<void>;
  offFunction?: () => Promise<void>;
}
/**
* CardSwap Component - Reusable Swap Card for various uses
* @author AzanoRivers | Manually created
* @param on (String) Text for the "ON" state
* @param off (String) Text for the "OFF" state
* @param onFunction (Async Function) Function to execute when switched to "ON"
* @param offFunction (Async Function) Function to execute when switched to "OFF"
*/
export function CardSwap({ on = "ON", off = "OFF", onFunction = async () => { }, offFunction = async () => { } }: CardSwapProps) {
  // [STATES]
  const [stateSwap, setStateSwap] = useState<boolean>(false);
  const { userData, setUserData } = useGumixUser();
  const isUserAction = useRef(false);
  
  // [FUNCTIONS]
  const handleSwap = () => {
    document.startViewTransition(() => {
      const newState = !stateSwap;
      isUserAction.current = true;
      setStateSwap(newState);
      setUserData({ userActiveHud: newState });
    });
  }
  // [EFFECTS]
  // run functions on swap change (only on user action)
  useEffect(() => {
    if (isUserAction.current) {
      if (stateSwap) {
        onFunction();
      } else {
        offFunction();
      }
      isUserAction.current = false;
    }
  }, [stateSwap, onFunction, offFunction]);
  
  // sync with userActiveHud (only when loaded from storage)
  useEffect(() => {
    if (userData?.userActiveHud !== undefined && !isUserAction.current) {
      setStateSwap(userData.userActiveHud);
    }
  }, [userData?.userActiveHud]);

  // [RENDER]
  return (
    <article className="h-full w-full flex justify-center items-center">
      <div className="flex h-14 w-44 border-2 border-gumix-pink dark:border-gumix-pink-light rounded-md cursor-pointer text-gumix-pink/30 dark:text-gumix-pink-light/40" onClick={handleSwap}>
        <div className={`w-2/4 h-full flex items-center justify-center text-4xl font-jersey  ${stateSwap && "font-bold bg-gumix-pink text-gumix-pink-light dark:text-background dark:bg-gumix-pink-light"}`}>
          {on}
        </div>
        <div className={`w-2/4 h-full flex items-center justify-center text-4xl font-jersey  ${!stateSwap && "font-bold bg-gumix-pink dark:bg-gumix-pink-light text-gumix-pink-light dark:text-background"}`}>
          {off}
        </div>
      </div>
    </article>
  )
}
