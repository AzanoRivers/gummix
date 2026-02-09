/**
 * Font Injection Helper for Shadow DOM
 * @author AzanoRivers | Claude Sonnet 4.5
 * 
 * Handles dynamic @font-face injection for Chrome extensions in external pages.
 * 
 * WHY THIS EXISTS:
 * When injecting content into external pages (like play.pixels.xyz), CSS files
 * cannot use browser.runtime.getURL() to resolve extension font URLs. This script
 * dynamically injects @font-face with the correct chrome-extension:// URL.
 * 
 * USAGE:
 * ```typescript
 * // Single font (Jersey 10)
 * const fontUrl = browser.runtime.getURL('/fonts/Jersey10-Regular.ttf');
 * injectFontFace(shadowRoot, fontUrl);
 * await preloadFont(fontUrl);
 * 
 * // Multiple fonts with custom config
 * const boldFontUrl = browser.runtime.getURL('/fonts/Jersey10-Bold.ttf');
 * injectFontFace(shadowRoot, boldFontUrl, {
 *   family: 'Jersey 10',
 *   weight: '700',
 *   style: 'normal',
 *   display: 'swap'
 * });
 * ```
 */

interface FontConfig {
  family: string;
  weight?: string;
  style?: string;
  display?: 'auto' | 'block' | 'swap' | 'fallback' | 'optional';
}

/**
 * Generate @font-face CSS with dynamic URL
 * Only generates what MUST be dynamic (the URL)
 */
function generateFontFace(fontUrl: string, config: FontConfig): string {
  return `
    @font-face {
      font-family: '${config.family}';
      src: url('${fontUrl}') format('truetype');
      font-weight: ${config.weight || '400'};
      font-style: ${config.style || 'normal'};
      font-display: ${config.display || 'block'};
    }
  `;
}
/**
 * Inject @font-face into Shadow DOM with extension URL
 * Only injects the minimum necessary - static styles should be in CSS
 */
export function injectFontFace(
  shadowRoot: ShadowRoot, 
  fontUrl: string,
  config: FontConfig = { family: 'Jersey 10' }
): void {
  const fontStyle = document.createElement('style');
  fontStyle.id = `font-inject-${config.family.replace(/\s/g, '-').toLowerCase()}`;
  fontStyle.textContent = generateFontFace(fontUrl, config);
  
  // Insert as FIRST child for maximum priority
  if (shadowRoot.firstChild) {
    shadowRoot.insertBefore(fontStyle, shadowRoot.firstChild);
  } else {
    shadowRoot.appendChild(fontStyle);
  }  
}
/**
 * Preload font using FontFace API
 * Ensures font is loaded before rendering
 */
export async function preloadFont(
  fontUrl: string,
  config: FontConfig = { family: 'Jersey 10' }
): Promise<void> {
  try {
    const fontFace = new FontFace(config.family, `url(${fontUrl})`, {
      weight: config.weight || '400',
      style: config.style || 'normal',
    });
    const loadedFont = await fontFace.load();
    document.fonts.add(loadedFont);
  } catch (error) {
    console.error(`[Font Injection] ${config.family} preload failed:`, error);
    throw error;
  }
}
