import type { ImageAdapter } from "./ImageAdapter";

const numberProps: (keyof Partial<ImageAdapter<any>>)[] = ["width", "height"];

const methods: (keyof Partial<ImageAdapter<any>>)[] = [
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
];

/**
 * Type guard for {@link ImageAdapter}.
 *
 * @param obj
 *
 * @category Image Adapter
 * @public
 */
export function isImageAdapter(obj: unknown): obj is ImageAdapter<any> {
  if (typeof obj !== "object" || obj === null) {
    return false;
  }
  const candidate = obj as Partial<ImageAdapter<any>>;
  return (
    numberProps.every(
      (prop) => prop in candidate && typeof candidate[prop] === "number"
    ) &&
    methods.every(
      (method) => method in candidate && typeof candidate[method] === "function"
    )
  );
}
