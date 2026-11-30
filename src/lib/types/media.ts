/**
 * `Media` object served by the API wherever an image is shown (ARCHITECTURE §6.1).
 * Temporary hand-written mirror: replaced by the types generated from the OpenAPI schema in F1.
 */
export type MediaVariant = {
  url: string;
  width: number;
};

export type Media = {
  id: number;
  alt: string;
  caption: string | null;
  credit: string | null;
  width: number;
  height: number;
  /** Focal point, 0 to 100 on each axis; becomes `object-position: x% y%`. */
  focal: { x: number; y: number };
  /** Blurred preview as a `data:` URI (LQIP). */
  placeholder: string | null;
  /** Narrower than 1080 px: never used full screen. */
  is_low_res: boolean;
  variants: {
    thumb: MediaVariant;
    medium: MediaVariant;
    large: MediaVariant;
  };
};
