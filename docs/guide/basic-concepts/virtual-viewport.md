# Virtual Viewport

[[toc]]

The virtual viewport describes where the 'real' part of an image (the part that holds pixel data) lies on a larger,
virtual 'canvas'. It is ImageMagick's virtual canvas and page offset.

Lens represents it with the [`Viewport`](/api/viewport) class, which also has helper methods for common viewport
operations. A viewport is defined by two points:

- `(x1, y1)`: the coordinates of the top-left pixel on the canvas. You can also think of it as the offset of the
  image origin.
- `(x2, y2)`: the coordinates of the bottom-right pixel on the canvas.

For a new image, these points are `(0, 0)` and `(imageWidth - 1, imageHeight - 1)`.

Distortions work with viewport coordinates, not image pixel coordinates. Usually they are the same.

## Resolving output image viewport

Lens first creates a blank output image, then loops through its viewport coordinates and maps each to the source
image to look up its color.

There are three ways to choose the output viewport (and so the output size), set with the
[`viewport`](/api/distortion-api#viewport) option.

### Using source image's viewport

The default is to use the source image viewport (ImageMagick's `-distort`). It works with every distortion, but the
result may not contain the whole distorted image. It can even be completely empty.

Look at this code:

```ts
import { distort, Canvas } from "@alxcube/lens";
// example image of size 100x100
const imgUrl = "some-image-100x100.png";
const adapter = await Canvas.createFromUrl(imgUrl);
const { x1: sx1, y1: sy1, x2: sx2, y2: sy2 } = adapter.getViewport();
console.log(sx1, sy1, sx2, sy2); // 0, 0, 99, 99

// Move image 100px to the right, using Affine distortion
const { image } = await distort(adapter, "Affine", [0, 0, 100, 0]);
const { x1: dx1, y1: dy1, x2: dx2, y2: dy2 } = image.getViewport();
console.log(dx1, dy1, dx2, dy2); // 0, 0, 99, 99 -- source and result viewports are equal

// display image
const canvas = document.createElement("canvas");
canvas.width = image.width;
canvas.height = image.height;
canvas.getContext("2d").drawImage(image.getResource(), 0, 0);
document.body.appendChild(canvas);
```

The distorted image is empty, since all the pixels moved out of the viewport.

### Calculating 'best-fit' viewport

With the `viewport` option set to `true` or `"bestFit"` (ImageMagick's `+distort`), Lens calculates the 'best-fit'
viewport, which holds the whole distorted image.

Not every distortion supports it: Bilinear, Barrel, Polynomial and Shepards don't, as in ImageMagick. For them the
option is ignored, and the source image viewport is used. `Arc` always uses its best fit, whatever the `viewport`
option, unless you provide a viewport.

Let's change the code above to use the best fit:

<!-- prettier-ignore-start -->
```ts
import { distort, Canvas } from "@alxcube/lens";
// example image of size 100x100
const imgUrl = "some-image-100x100.png";
const adapter = await Canvas.createFromUrl(imgUrl);
const { x1: sx1, y1: sy1, x2: sx2, y2: sy2 } = adapter.getViewport();
console.log(sx1, sy1, sx2, sy2); // 0, 0, 99, 99

// Move image 100px to the right, using Affine distortion
const { image } = await distort(adapter, "Affine", [0, 0, 100, 0]); // [!code --];
const { image } = await distort(adapter, "Affine", [0, 0, 100, 0], { // [!code ++]
  viewport: true, // [!code ++]
}); // [!code ++]
const { x1: dx1, y1: dy1, x2: dx2, y2: dy2 } = image.getViewport();
console.log(dx1, dy1, dx2, dy2); // 0, 0, 99, 99 -- source and result viewports are equal // [!code --]
console.log(dx1, dy1, dx2, dy2); // 100, 0, 199, 99 -- source and result viewports are now different // [!code ++]

// display image
const canvas = document.createElement("canvas");
canvas.width = image.width;
canvas.height = image.height;
canvas.getContext("2d").drawImage(image.getResource(), 0, 0);
document.body.appendChild(canvas);
```
<!-- prettier-ignore-end -->

Now the distorted image looks the same as the original (almost: it is resampled), but its viewport is different.
With this viewport offset, you can compose the distorted image with other images in the right place.

### Using user-provided viewport

Finally, you can set the `viewport` option to the exact output viewport you want (ImageMagick's
`-define distort:viewport`). Use it to crop the result, or to enlarge the output so that it holds the whole image for
distortions without a best fit.

Provide it as a `Viewport` instance:

```ts {6}
import { distort, Viewport } from "@alxcube/lens";

// ...

const result = await distort(img, distortionName, args, {
  viewport: new Viewport(topLeftX, topLeftY, bottomRightX, bottomRightY),
});
```

Or as a viewport literal:

```ts {2-7,13-18}
distort(image, distortionName, args, {
  viewport: {
    x1: topLeftX,
    y1: topLeftY,
    x2: bottomRightX,
    y2: bottomRightY,
  },
});

// or

distort(image, distortionName, args, {
  viewport: {
    width: outputWidth,
    height: outputHeight,
    x: topLeftX, // optional, equals 0 if omitted
    y: topLeftY, // optional, equals 0 if omitted
  },
});
```

Let's change our code to use it:

<!-- prettier-ignore-start -->
```ts
import { distort, Canvas } from "@alxcube/lens"; // [!code --]
import { distort, Canvas, Viewport } from "@alxcube/lens"; // [!code ++]
// example image of size 100x100
const imgUrl = "some-image-100x100.png";
const adapter = await Canvas.createFromUrl(imgUrl);
const { x1: sx1, y1: sy1, x2: sx2, y2: sy2 } = adapter.getViewport();
console.log(sx1, sy1, sx2, sy2); // 0, 0, 99, 99

// Move image 100px to the right, using Affine distortion
const { image } = await distort(adapter, "Affine", [0, 0, 100, 0], {
  viewport: true, // [!code --]
  viewport: new Viewport(0, 0, 199, 99), // [!code ++]
});
const { x1: dx1, y1: dy1, x2: dx2, y2: dy2 } = image.getViewport();
console.log(dx1, dy1, dx2, dy2); // 100, 0, 199, 99 -- source and result viewports are now different // [!code --]
console.log(dx1, dy1, dx2, dy2); // 0, 0, 199, 99 -- same as was provided // [!code ++]

// display image
const canvas = document.createElement("canvas");
canvas.width = image.width;
canvas.height = image.height;
canvas.getContext("2d").drawImage(image.getResource(), 0, 0);
document.body.appendChild(canvas);
```
<!-- prettier-ignore-end -->

Now the distorted image is 200x100 px, with an empty left half and the moved image in its right half.

## Source image offset

The source image can also have an offset on the virtual canvas: ImageMagick's page offset (`-page` / `-repage`). In Lens
it is the [`imageViewportOffset`](/api/distortion-api#imageviewportoffset) option, or an offset set on the source
adapter's viewport. Lens handles it exactly as ImageMagick's `DistortImage()` does:

- Distortion arguments are in virtual canvas coordinates, and the defaults that depend on the image position (e.g. the
  default centre of `ScaleRotateTranslate`, `Barrel`, `Polar` or `Cylinder2Plane`) include the offset.
- **With a best fit** (`viewport: "bestFit"` or `true`, ImageMagick's `+distort`, for a distortion that supports it),
  the mapped source coordinates are virtual canvas coordinates: the offset is subtracted before the source pixels are
  read, so the image moves with its offset.
- **Without a best fit** (the source viewport, a user-provided viewport, or a distortion that has no best fit), the
  offset is not subtracted: it only moves the offset-dependent defaults, not the image. Without a `viewport` option the
  result has the source size at `(0, 0)`, like ImageMagick's `-distort` output.
- **Arc** always computes a best fit, but ImageMagick never subtracts the offset for it, so with an offset source the
  lookup is shifted by the offset. Lens does the same.
- **DePolar** ignores the output viewport offset in its mapping: a user-provided viewport offset only moves the result.

```ts
// IM: magick image.png -repage +10+5 -distort SRT 30 result.png
const result = await distort(image, "SRT", [30], {
  imageViewportOffset: [10, 5], // rotates around the offset centre
});
result.image.getViewport(); // starts at (0, 0), source size

// IM: magick image.png -repage +10+5 +distort SRT 30 result.png
const bestFit = await distort(image, "SRT", [30], {
  imageViewportOffset: [10, 5],
  viewport: "bestFit", // the image moves with its offset
});
```

---

## Links

- [Viewport section](https://www.imagemagick.org/Usage/distorts/#distort_viewport) at
  ImageMagick distortions page.
- [Virtual Canvas](https://www.imagemagick.org/Usage/basics/#virtual_canvas) at
  ImageMagick docs.
