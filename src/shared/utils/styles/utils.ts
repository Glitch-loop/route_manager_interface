/** Generates a random six-digit uppercase hexadecimal color. */
export function generateRandomColor(): string {
    const letters = '0123456789ABCDEF';
    let color = '#';
    for (let i = 0; i < 6; i++) {
        color += letters[Math.floor(Math.random() * 16)];
    }
    return color;
};

/**
 * Chooses black or white text using a weighted RGB brightness threshold.
 *
 * @param hexColor - Six-digit hexadecimal color, with or without `#`.
 * @returns `#000000` for brightness above 0.5; otherwise `#FFFFFF`.
 */
export function getContrastColor(hexColor: string): string {
    const hex = hexColor.replace('#', '');
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.5 ? '#000000' : '#FFFFFF';
};

/**
 * Interpolates a six-digit hexadecimal color toward white at a given position.
 *
 * @param hexColor - Base color, with or without `#`.
 * @param position - Zero-based position in the gradient.
 * @param total - Number of positions; use at least two.
 * @returns A hexadecimal color. Positions and channel values are not clamped.
 */
export function getGradientColor(hexColor: string, position: number, total: number): string {
    const hex = hexColor.replace('#', '');
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);

    const factor = position / (total - 1);
    const newR = Math.round(r + (255 - r) * factor);
    const newG = Math.round(g + (255 - g) * factor);
    const newB = Math.round(b + (255 - b) * factor);

    return `#${newR.toString(16).padStart(2, '0')}${newG.toString(16).padStart(2, '0')}${newB.toString(16).padStart(2, '0')}`;
}

/**
 * Converts HSL components to a hexadecimal RGB color.
 *
 * @param h - Hue in degrees.
 * @param s - Saturation as a percentage.
 * @param l - Lightness as a percentage.
 */
const hslToHex = (h: number, s: number, l: number) => {
  s /= 100;
  l /= 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => Math.round(255 * (l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1))));
  return `#${f(0).toString(16).padStart(2, "0")}${f(8).toString(16).padStart(2, "0")}${f(4).toString(16).padStart(2, "0")}`;
};

/**
 * Parses hexadecimal, RGB(A), or HSL(A) color notation into HSL components.
 * Alpha, when present, is ignored.
 *
 * @returns `[hue, saturation, lightness]`, with saturation and lightness as
 * percentages, or `null` when the color format is not recognized.
 */
const parseColorToHsl = (color: string): [number, number, number] | null => {
  const value = color.trim().toLowerCase();

  const hslMatch = value.match(/^hsla?\(\s*(-?[\d.]+)\s*,\s*([\d.]+)%\s*,\s*([\d.]+)%/);
  if (hslMatch) return [Number(hslMatch[1]), Number(hslMatch[2]), Number(hslMatch[3])];

  let r: number, g: number, b: number;
  const hexMatch = value.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/);
  const rgbMatch = value.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/);
  if (hexMatch) {
    const hex = hexMatch[1].length === 3
      ? hexMatch[1].split('').map(c => c + c).join('')
      : hexMatch[1];
    r = parseInt(hex.slice(0, 2), 16);
    g = parseInt(hex.slice(2, 4), 16);
    b = parseInt(hex.slice(4, 6), 16);
  } else if (rgbMatch) {
    [r, g, b] = [Number(rgbMatch[1]), Number(rgbMatch[2]), Number(rgbMatch[3])];
  } else {
    return null;
  }

  const rn = r / 255, gn = g / 255, bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const delta = max - min;
  const l = (max + min) / 2;
  if (delta === 0) return [0, 0, l * 100];

  const s = delta / (1 - Math.abs(2 * l - 1));
  let h: number;
  if (max === rn) h = ((gn - bn) / delta) % 6;
  else if (max === gn) h = (bn - rn) / delta + 2;
  else h = (rn - gn) / delta + 4;
  return [(h * 60 + 360) % 360, s * 100, l * 100];
};

/**
 * Adjusts a supported color's HSL lightness by percentage points, clamped to
 * `[0, 100]`. Unsupported color strings are returned unchanged.
 *
 * @param amount - Signed lightness adjustment in percentage points.
 */
const shiftColorLightness = (color: string, amount: number): string => {
  const hsl = parseColorToHsl(color);
  if (!hsl) return color;
  const [h, s, l] = hsl;
  return hslToHex(h, s, Math.min(100, Math.max(0, l + amount)));
};

/**
 * Produces a marker border by reducing the pin color's HSL lightness by 20
 * percentage points. Unsupported color strings are returned unchanged.
 */
export const generateMarkerBorderColor = (pinColor: string): string =>
  shiftColorLightness(pinColor, -20);

/**
 * Produces a marker center by increasing the pin color's HSL lightness by 15
 * percentage points. Unsupported color strings are returned unchanged.
 */
export const generateMarkerCenterColor = (pinColor: string): string =>
  shiftColorLightness(pinColor, 15);