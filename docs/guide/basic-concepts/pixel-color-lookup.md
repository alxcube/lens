# Pixel Color Lookup

[[toc]]

[Reverse pixel mapping](/guide/basic-concepts/reverse-pixel-mapping) still has a few problems. First, a destination
pixel at an integer position usually maps to a non-integer position in the source image, somewhere between the source
pixels. A process called **interpolation** determines the color at that position by mixing the colors of the
surrounding pixels (see [InterpolationMethod](/api/interpolation-method)).

Interpolation also handles the case where part of the image is 'stretched out', so that a single source pixel is
smeared over a large area of the destination. The opposite, where the image is compressed, is not handled well by
interpolation, and needs the techniques below.

## Supersampling

Interpolation works well for simple distortions. But if part of the source image is compressed into a much smaller
area, each destination pixel should merge a much larger area of the source image. Remember that pixels are not points:
each represents a rectangular area of a real image.

A simple pixel lookup fails there: it only looks up the color at a single 'point' of the source image (using the
surrounding pixels), and doesn't merge all the colors of the source area that is compressed into that destination
pixel.

A destination pixel then gets an essentially random color from the source area rather than the average of all its
colors. When all the pixels in an area do this, you get seemingly random isolated pixels, moiré patterns and
'stair-casing'. Thin lines look dotted or dashed, or disappear entirely. These effects are known as **aliasing
artifacts**.

One solution is to do more color lookups in the source image for every destination pixel. The simplest form is
known as **supersampling**, or oversampling. See
[Supersampling](https://en.wikipedia.org/wiki/Supersampling) on Wikipedia.

By taking more samples over the source area that maps onto each destination pixel, the color of that pixel
represents the distorted image more accurately. The more samples, the smoother and more realistic the result, and the
slower the distortion.

Supersampling only improves areas where the source image is compressed by more than 50%. Where the distortion
magnifies the image, or keeps about the same scale, a single interpolated lookup already gives a good result.

The quality of supersampling is limited by the number of samples per destination pixel, i.e. the scaling factor.
Larger factors are much slower, and still have their limits.

In summary, supersampling improves images with moderate distortions, such as rotations, shears, affine and simple
perspective distortions, but it can't fix every distortion.

::: tip
To use supersampling in Lens, set the `outputScaling` option to a value larger than 1:

```ts{2}
const result = await distort(image, distortionName, args, {
  outputScaling: 2,
});
```

:::

## Area resampling

One of the best alternatives to supersampling is **area resampling**.

Rather than distorting a larger image and averaging the result by resizing, area resampling determines how many
source pixels should be merged for each output pixel, based on the 'scale' of the distortion at that point. It finds
the rough 'area' of the source image that each output pixel represents, and merges (filters) all the pixels in that
area with a resampling filter.

The sampling area doesn't only move, it also changes size. One destination pixel may need only a few source colors,
or a single interpolated lookup (in enlargements), while another may need a very large number of pixels. Near
infinity (e.g. a perspective horizon) it may even have to include the whole source image.

The area that a destination pixel represents in the source image may also not be a square, circle or ellipse, but a
highly distorted shape, depending on the distortion. Handling such shapes exactly is very slow, or impossible.

## Elliptical Weighted Average (EWA)

Using an elliptical area of the source image for each destination pixel is known as **Elliptical Weighted Average
(EWA)** resampling. It was described by Paul Heckbert in _"Fundamentals of Texture Mapping and Image Warping"_.

An ellipse is the exact shape for [Affine](/guide/distortions/affine) and
[Perspective](/guide/distortions/perspective) distortions, and it is especially good for extreme scale reductions.
It is a reasonable fit for many other distortions, such as [Arc](/guide/distortions/arc),
[Polar](/guide/distortions/polar) and radial distortions like [Barrel](/guide/distortions/barrel).

It is a poor fit for strongly non-linear mappings such as [DePolar](/guide/distortions/polar) and
[Shepards](/guide/distortions/shepards). As in ImageMagick, these use a fixed unit ellipse, which does no area
resampling.

Supersampling doesn't have this shape problem, as each sample is reverse mapped on its own, so it is the better method
for such distortions. But as mentioned, it may sample too few or too many pixels.

## Summary

Area resampling with an ellipse (EWA) gives good results for scaled, affine and perspective distortions: all the
source pixels involved are merged into each destination pixel. It is the default in Lens and ImageMagick.

For very non-linear distortions, such as DePolar, or indeterminate ones, such as Shepards, finding the right area is
impractical, and supersampling is the best way to improve the result.

For plain tiling, enlargements and unscaled rotations, a fast single interpolated lookup
(`preferredResampler: "point"`) is usually all you need.

All these resampling techniques only determine the color of each pixel. Where each pixel comes from is decided by the
distortion itself.

---

## Links

- [Pixel Color Lookup](https://www.imagemagick.org/Usage/distorts/#lookup) at ImageMagick docs.
