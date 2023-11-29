import type { ImageAdapter } from "./ImageAdapter";

const numberProps: (keyof Partial<ImageAdapter<unknown>>)[] = [
  "width",
  "height",
];

const methods: (keyof Partial<ImageAdapter<unknown>>)[] = [
  "getViewport",
  "setViewport",
  "getBackgroundColor",
  "setBackgroundColor",
  "getVirtualPixelMethod",
  "setVirtualPixelMethod",
  "getInterpolationMethod",
  "setInterpolationMethod",
  "getQuantumRange",
  "getPixelColor",
  "setPixelColor",
  "getAverageColor",
  "getBlank",
  "getInterpolatedPixelColor",
  "scale",
  "getResource",
  "commit",
];

/**
 * Type guard for ImageAdapter.
 *
 * @param obj
 * @public
 */
export function isImageAdapter(obj: unknown): obj is ImageAdapter<unknown> {
  if (typeof obj !== "object" || obj === null) {
    return false;
  }
  return (
    numberProps.every(
      (prop) =>
        typeof (obj as Partial<ImageAdapter<unknown>>)[prop] === "number"
    ) &&
    methods.every(
      (method) =>
        typeof (obj as Partial<ImageAdapter<unknown>>)[method] === "function"
    )
  );
}
