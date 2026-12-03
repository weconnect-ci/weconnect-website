import { expect, test } from "@playwright/test";
import { canFillScreen, fullscreenImageProps, isRemoteMedia, mediaImageProps, mediaLoader, pickVariant } from "@/lib/media";
import type { Media } from "@/lib/types";

/** ARCHITECTURE §10.3: variant loader, blur, focal point, low resolution never full screen. */

const remote: Media = {
  id: 7,
  alt: "Promotion Fullstack",
  caption: null,
  credit: null,
  width: 1280,
  height: 852,
  focal: { x: 30, y: 70 },
  placeholder: "data:image/webp;base64,AAAA",
  is_low_res: false,
  variants: {
    thumb: { url: "https://media.example.test/media/2026/11/x/thumb.webp", width: 480 },
    medium: { url: "https://media.example.test/media/2026/11/x/medium.webp", width: 1080 },
    large: { url: "https://media.example.test/media/2026/11/x/large.webp", width: 1280 },
  },
  share: { url: "https://media.example.test/media/2026/11/x/share.jpg", width: 1200, height: 799 },
};

const bundled: Media = {
  ...remote,
  placeholder: null,
  variants: {
    thumb: { url: "/_next/static/media/photo.jpg", width: 1280 },
    medium: { url: "/_next/static/media/photo.jpg", width: 1280 },
    large: { url: "/_next/static/media/photo.jpg", width: 1280 },
  },
};

test("picks the smallest variant that covers the requested width", () => {
  expect(pickVariant(remote, 320).width).toBe(480);
  expect(pickVariant(remote, 480).width).toBe(480);
  expect(pickVariant(remote, 481).width).toBe(1080);
  expect(pickVariant(remote, 3840).width).toBe(1280);
  const loader = mediaLoader(remote);
  expect(loader?.({ src: remote.variants.large.url, width: 750 })).toBe(remote.variants.medium.url);
});

test("keeps Next's optimizer for the bundled photos of the static adapter (parity)", () => {
  expect(isRemoteMedia(bundled)).toBe(false);
  expect(mediaLoader(bundled)).toBeUndefined();
  expect(mediaImageProps(bundled)).toEqual({ src: "/_next/static/media/photo.jpg", loader: undefined, placeholder: "empty" });
});

test("uses the blur preview of the API", () => {
  expect(mediaImageProps(remote)).toMatchObject({ placeholder: "blur", blurDataURL: remote.placeholder });
  expect(mediaImageProps(remote, { blur: false })).toMatchObject({ placeholder: "empty" });
});

test("never stretches a low-resolution photo to the screen", () => {
  expect(canFillScreen(remote)).toBe(true);
  expect(fullscreenImageProps(remote)).toMatchObject({ fill: true, sizes: "100vw" });
  const low: Media = { ...remote, width: 752, height: 423, is_low_res: true };
  expect(canFillScreen(low)).toBe(false);
  const props = fullscreenImageProps(low);
  expect(props).toMatchObject({ width: 752, height: 423, sizes: "752px" });
  expect(props).not.toHaveProperty("fill");
  expect(props.style).toMatchObject({ maxWidth: "min(100%, 752px)", maxHeight: "min(100%, 423px)" });
});
