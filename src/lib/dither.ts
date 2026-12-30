/** A 4×4 ordered dither: compare a value's fraction with `BAYER[(y % 4) * 4 + (x % 4)]`. */
export const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((n) => (n + 0.5) / 16);
