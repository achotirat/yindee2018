// Rasterizes the live BottleScene <svg> to a 1:1 PNG data URI for the inquiry attachment.
// The SVG is loaded as a standalone image document, so fonts and the logo must be data URIs.

export const MAX_IMAGE_CHARS = 1_500_000; // stays under the server cap of 1_600_000
const FONT_URL = '/fonts/GoogleSans-Thai.woff2';
const EXPORT_SIZES = [1080, 720];

export function fontFaceCss(base64Woff2: string): string {
  return `@font-face{font-family:'GoogleSansThai';src:url(data:font/woff2;base64,${base64Woff2}) format('woff2');font-weight:400 700;}text{font-family:'GoogleSansThai',sans-serif;}`;
}

export function inlineSvg(markup: string, extraCss: string): string {
  return markup.replace(/<svg([^>]*)>/, `<svg$1><style>${extraCss}</style>`);
}

function toBase64(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(bin);
}

let fontCssPromise: Promise<string> | null = null;
function loadFontCss(): Promise<string> {
  fontCssPromise ??= fetch(FONT_URL)
    .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
    .then((buf) => fontFaceCss(toBase64(buf)))
    .catch(() => {
      fontCssPromise = null; // transient failure — retry on next export
      return ''; // export still works, headline just falls back to a system font
    });
  return fontCssPromise;
}

async function rasterize(svg: SVGSVGElement, size: number, fontCss: string): Promise<string> {
  const clone = svg.cloneNode(true) as SVGSVGElement;
  clone.setAttribute('width', String(size));
  clone.setAttribute('height', String(size));
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  const markup = inlineSvg(new XMLSerializer().serializeToString(clone), fontCss);
  const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
  const img = new Image();
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error('svg image failed to load'));
    img.src = url;
  });
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('no 2d context');
  ctx.drawImage(img, 0, 0, size, size);
  return canvas.toDataURL('image/png');
}

export async function exportDesignImage(svg: SVGSVGElement): Promise<string | null> {
  try {
    const fontCss = await loadFontCss();
    for (const size of EXPORT_SIZES) {
      const dataUrl = await rasterize(svg, size, fontCss);
      if (dataUrl.length <= MAX_IMAGE_CHARS) return dataUrl;
    }
    return null; // even 720px is too heavy (giant logo) — summary-only fallback
  } catch {
    return null;
  }
}
