import { useEffect, useRef } from 'react';
import { Footer, Header, CardSwap, GumixLoader } from '@/components';
import { useSimulatePromise, useLocalStorage, useGumixUser, useSwapTheme } from '@/hooks';
/**
 * App Component - Main popup extension layout
 * @author AzanoRivers | Manually created
 */
export function App() {
  // [STATES & REFS]
  const { setValue: setActiveHud, getStorageValue } = useLocalStorage<boolean>('userActiveHud', false);
  const { loading, run } = useSimulatePromise(1000);
  const isFirstRun = useRef(false);
  const { swapTheme } = useSwapTheme();
  const { setUserData } = useGumixUser();
  // [FUNCTIONS]
  const onSetActiveHud = async () => {
    await setActiveHud(true);
    setUserData({ userActiveHud: true });
  }
  const offSetActiveHud = async () => {
    await setActiveHud(false);
    setUserData({ userActiveHud: false });
  }
  // [EFFECTS]
  useEffect(() => {
    // first run only - load data immediately before loading starts
    if (!isFirstRun.current) {
      isFirstRun.current = true;
      const fetchInitialHudState = async () => {
        const initialData = await getStorageValue<{
          userActiveHud: boolean;
          userTheme: string;
        }>(['userActiveHud', 'userTheme']);
        if (initialData.userActiveHud !== undefined) {
          setUserData({ userActiveHud: initialData.userActiveHud });
        }
        if (initialData.userTheme) {
          swapTheme(initialData.userTheme as 'light' | 'dark');
        }
      };
      fetchInitialHudState();
      run();
    }
  }, [loading, run]);
  // [RENDER]
  return (
    <main className='h-full w-full flex flex-col justify-between items-center cursor-pixel-hand'>
      <section className='h-[20%] w-full'>
        <Header />
      </section>
      <section className='h-[70%] w-full flex flex-col justify-center items-center px-2'>
        <div className='h-max w-full flex flex-col items-center justify-center gap-2'>
          {(loading)
            ?
            <GumixLoader text='Pixi Gummies' className='text-3xl font-bold' />
            :
            <div className='h-full w-full fade-in-delayed flex flex-col justify-center items-center'>
              <h4 className='text-gumix-pink dark:text-gumix-pink-light text-base font-semibold'>
                Turn HUD On/Off in Pixels
              </h4>
              <CardSwap onFunction={onSetActiveHud} offFunction={offSetActiveHud} />
            </div>
          }
        </div>
      </section>
      <footer className='h-[10%] flex flex-col w-full px-2 mb-1'>
        <Footer />
      </footer>
    </main>
  );
}
