# ScaleRotateTranslate Distortion

ScaleRotateTranslate (SRT) is an affine distortion given as a centre point, a scale, a rotation angle and a
translation, rather than as control points or a matrix. It is the simplest way to rotate, scale and move an image.
It supports best fit viewport calculation.

```ts
const result = await distort(image, "ScaleRotateTranslate", args);
```

`"SRT"` (`Distortion.SRT`) is an alias of `"ScaleRotateTranslate"` (`Distortion.SCALE_ROTATE_TRANSLATE`), as in
ImageMagick (`-distort SRT`). Both names take the same arguments and give the same result.

## Arguments

The meaning of the arguments depends on how many are given (1 to 7):

| Arguments | Form                                        |
| --------- | ------------------------------------------- |
| 1         | `[angle]`                                   |
| 2         | `[scale, angle]`                            |
| 3         | `[x, y, angle]`                             |
| 4         | `[x, y, scale, angle]`                      |
| 5         | `[x, y, scaleX, scaleY, angle]`             |
| 6         | `[x, y, scale, angle, newX, newY]`          |
| 7         | `[x, y, scaleX, scaleY, angle, newX, newY]` |

The actions are applied in this order:

- `x, y`: the centre of the transforms. Default: the centre of the source image, including its viewport offset
  (`imageViewportOffset`), like ImageMagick's page offset.
- `scaleX, scaleY` (or `scale` for both): scale the image around the centre. Default: `1`. A scale of zero throws
  `InvalidArgument`.
- `angle`: rotate the image around the centre, in degrees. Positive angles rotate clockwise (the y axis points down).
- `newX, newY`: move the centre to this point. Default: `x, y` (no movement).

An empty argument list or more than 7 arguments throw `InvalidArgumentsLength`.

Internally the arguments are converted to the 6 coefficients of an [affine distortion](/guide/distortions/affine), so
SRT gives exactly the same result as the equivalent `Affine` or `AffineProjection` distortion. The returned
`distortion` is an `Affine` instance.

## Examples

Rotate by 30 degrees clockwise around the image centre:

```ts
const result = await distort(image, "ScaleRotateTranslate", [30]);
```

Scale to 70% and rotate around the image centre, with a viewport that holds the whole result:

```ts
const result = await distort(image, "ScaleRotateTranslate", [0.7, 30], {
  viewport: "bestFit",
});
```

Put the top-left corner of the image at the point (360, 288), at half size, rotated 20 degrees counter-clockwise:

```ts
const result = await distort(
  image,
  "ScaleRotateTranslate",
  [0, 0, 0.5, 0.5, -20, 360, 288]
);
```

See also the [ScaleRotateTranslate example](/examples/scale-rotate-translate/srt-example).

---

## Links

- [ScaleRotateTranslate distortion](https://imagemagick.org/Usage/distorts/#srt) at ImageMagick docs.
