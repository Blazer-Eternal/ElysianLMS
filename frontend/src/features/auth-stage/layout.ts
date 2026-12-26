/** Page geometry (1200×742). The stage panel sits above the forms and slides between the halves. */
export const PAGE_W = 1200;
export const PAGE_H = 742;
export const INSET = 14;
export const PANEL_W = 572;
export const PANEL_H = PAGE_H - INSET * 2;
/** Panel's left edge: log in (panel on the left) vs sign up (panel on the right). */
export const PANEL_LEFT = { login: INSET, signup: PAGE_W - INSET - PANEL_W } as const;
export const PANEL_FULL_W = PAGE_W - INSET * 2;
/** Form column, centred in the free half. */
export const COL_W = 380;
export const COL_X = {
  login: PAGE_W / 2 + (PAGE_W / 2 - COL_W) / 2,
  signup: (PAGE_W / 2 - COL_W) / 2,
} as const;

/** Where each course card sits inside the panel's 572-wide inner box, per layout. */
export type PostSpot = { x: number; y: number; r: number; s: number; o?: number };
export const POST_SPOTS: Record<"login" | "signup" | "done", PostSpot[]> = {
  // a layered collage in the upper half, the headline below it
  login: [
    { x: 150, y: 184, r: -7, s: 0.98 },
    { x: 420, y: 156, r: 6, s: 0.94 },
    { x: 296, y: 282, r: -1.5, s: 1.04 },
    { x: 474, y: 318, r: 9, s: 0.76, o: 0.92 },
    { x: 98, y: 330, r: -12, s: 0.74, o: 0.92 },
  ],
  // pushed out to the corners as a frame around the live profile card
  signup: [
    { x: 96, y: 128, r: -10, s: 0.62 },
    { x: 486, y: 118, r: 9, s: 0.6 },
    { x: 474, y: 606, r: -8, s: 0.6 },
    { x: 100, y: 618, r: 7, s: 0.58 },
    { x: 290, y: 650, r: 0, s: 0.5, o: 0 },
  ],
  // the panel is full width: the work fans out wide around the account card
  done: [
    { x: -150, y: 200, r: -12, s: 0.74 },
    { x: 720, y: 190, r: 11, s: 0.72 },
    { x: 760, y: 520, r: -9, s: 0.7 },
    { x: -190, y: 520, r: 8, s: 0.7 },
    { x: 286, y: 790, r: 0, s: 0.6, o: 0 },
  ],
};
export const POST_W = 210;
export const POST_H = 230;
/** The live profile card inside the panel. */
export const CARD_W = 384;
export const CARD_H = 312;
export const CARD_Y = 214;
