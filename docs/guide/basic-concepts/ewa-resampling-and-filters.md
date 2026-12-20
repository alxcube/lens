# EWA Resampling and Filters

Once you know where a destination pixel 'hits' the source image, you need to determine its color from the source
pixels near that point.

By default, `distort()` uses the area resampling method EWA (Elliptical Weighted Average): it averages a larger area
of the source image, weighted by a filter, to get the right color for the pixel (see
[Pixel Color Lookup](/guide/basic-concepts/pixel-color-lookup#elliptical-weighted-average-ewa)).

The `filter` option selects the filter: a built-in preset ([FilterName](/api/filter-name)), a custom
[preset](/api/resample-filter#resamplefilterpreset-interface), or your own `ResampleFilter` object.

```ts{6}
import { distort, FilterName } from "@alxcube/lens";

// ...

const result = await distort(image, distortionName, args, {
  filter: FilterName.ROBIDOUX_SHARP,
});
```

Lens has the same filter presets as ImageMagick's `-filter` option (see [FilterName](/api/filter-name)). They are
set up as ImageMagick sets them up for `-distort`, i.e. for cylindrical (EWA) use, and give the same output:

- Windowed Sinc filters (`HANN`, `HAMMING`, `BLACKMAN`, `KAISER`, `PARZEN`, `BOHMAN`, `BARTLETT`) become windowed
  **Jinc** filters with 3 lobes. The `LANCZOS` family is Jinc-windowed Jinc. `WELCH` and `COSINE` are mapped to
  Lanczos by ImageMagick, so in EWA they are the same as `LANCZOS`.
- `SINC`, `SINC_FAST` and `JINC` are raw, unwindowed functions. They are there for completeness and experiments.
- `BOX` uses support `sqrt(2)/2`, so the ellipse covers the corners of the pixel square.

Which one to use:

- `ROBIDOUX_SHARP` (the Lens default) and `ROBIDOUX` (the ImageMagick default): good general-purpose filters tuned
  for EWA, sharp without visible ringing. `ROBIDOUX_SHARP` is slightly sharper.
- `LANCZOS_2_SHARP`, `MITCHELL`: similar, slightly sharper or softer cubic-like results.
- `LANCZOS`, `LANCZOS_SHARP`, `LANCZOS_RADIUS`: sharper, with some ringing (halos) at hard edges. Good for
  photographs and strong minification.
- `GAUSSIAN`, `CUBIC`, `SPLINE`, `QUADRATIC`: smooth and blurry, no ringing. Good for noisy images or to avoid
  aliasing artefacts.
- `TRIANGLE`, `HERMITE`, `BOX`: small supports, fast, blocky or soft results.
- `CATROM`: sharp interpolating cubic.

Run time grows with the filter's support (the ellipse area), not with the function: 3-lobe Jinc filters (`LANCZOS`,
`HANN`, `KAISER`, ...) take about 2× the time of `ROBIDOUX` (support 2), `SINC` / `SINC_FAST` (support 4) about 3×,
`TRIANGLE`, `HERMITE` and `BOX` about half.

Use the `filterBlur` option to blur (`> 1`) or sharpen (`< 1`) any filter. It multiplies the preset's own blur, like
ImageMagick's `-define filter:blur`.

::: tip
If you are interested in deeper understanding of filters, you can find much more
detailed info at [ImageMagick Resample Filters](https://www.imagemagick.org/Usage/filter/)
page, especially in [Cylindrical Filters](https://www.imagemagick.org/Usage/filter/#cylindrical)
section.
:::

## Resampling Failure

In some situations the EWA ellipse doesn't 'hit' any pixel to average: it is so small or thin that it falls between
the pixel centers. Without any pixel colors, it can't produce a color.

This is rare, unless you use custom filter settings. It also happens at image edges, where only the negative lobe of
a filter covers opaque pixels. Whenever no pixels are hit, or the filter weights don't add up to a positive number,
Lens falls back to an interpolated lookup with the `interpolationMethod`, as if EWA were turned off (see below), as
ImageMagick does.

To see where this happens, use `InterpolationMethod.BACKGROUND` with an unusual background color, which highlights
these pixels:

```ts{6-7}
import { distort, InterpolationMethod } from "@alxcube/lens";

// ...

const result = await distort(image, distortionName, args, {
  interpolationMethod: InterpolationMethod.BACKGROUND,
  imageBackgroundColor: "#00ff00", // Green
});
```

## Interpolated, or Direct Color Lookup

Set the `preferredResampler` option to `"point"` to turn off EWA resampling:

```ts {2}
const result = await distort(image, distortionName, args, {
  preferredResampler: "point",
});
```

Lens then uses fast and simple pixel interpolation: it looks up the color at a single point of the source image,
without any resampling area, interpolated from the nearest pixels with the
[interpolation method](/api/interpolation-method).

Interpolation causes severe aliasing wherever the image is shrunk. But it works very well for small distortions such
as rotations, for tiling, and for enlargements. Combine it with
[supersampling](/guide/basic-concepts/pixel-color-lookup#supersampling) to improve areas that are strongly
compressed.

---

## Links

- [Resample Filters](https://www.imagemagick.org/Usage/filter/) at ImageMagick docs.
- [EWA Resampling and Filters](https://www.imagemagick.org/Usage/distorts/#distort_ewa) at ImageMagick docs.
