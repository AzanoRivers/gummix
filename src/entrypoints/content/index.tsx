/**
 * Content Script Entry Point - Injects Gumix HUD into Pixels.xyz
 * @author AzanoRivers | Claude Sonnet 4.5
 */
import ReactDOM from 'react-dom/client';
import { App } from './App';
import { injectFontFace, preloadFont } from './fontInjection';
import '@/styles/hud.css';
import './font-utilities.css';

export default defineContentScript({
  matches: [
    '*://play.pixels.xyz/*',
    'https://www.azanorivers.com/*',
    'http://www.azanorivers.com/*'
  ],
  runAt: 'document_end',
  cssInjectionMode: 'ui', // Inject CSS into Shadow DOM instead of page
  async main(ctx) {
    // Get font URL first
    const fontUrl = browser.runtime.getURL('/fonts/Jersey10-Regular.ttf');
    const ui = await createShadowRootUi(ctx, {
      name: 'gumix-hud',
      position: 'overlay',
      anchor: 'body',
      append: 'last',
      onMount: async (container) => {
        // Get the shadow root
        const shadowRoot = container.getRootNode() as ShadowRoot;
        
        // Inject only @font-face with dynamic URL (static styles are in CSS)
        injectFontFace(shadowRoot, fontUrl);
        // Preload the font
        await preloadFont(fontUrl);
        
        // Create wrapper div for React root
        const wrapper = document.createElement('div');
        container.append(wrapper);
        
        // Mount React app
        const root = ReactDOM.createRoot(wrapper);
        root.render(<App />);
        
        return { root, wrapper };
      },
      onRemove: (elements) => {
        // Cleanup when UI is removed (synchronous)
        elements?.then(({ root, wrapper }) => {
          root?.unmount();
          wrapper?.remove();
        }).catch(err => {
          console.error('[Gumix HUD] Error during cleanup:', err);
        });
      },
    });
    // Mount the UI
    ui.mount();
  },
});
