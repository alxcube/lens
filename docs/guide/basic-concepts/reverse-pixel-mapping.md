# Reverse Pixel Mapping

Reverse pixel mapping is the image distortion technique Lens uses, as ImageMagick does.

[[toc]]

## Forward pixel mapping

A distortion is a mathematical function. Its parameters are the coordinates of a source image point, and its value is
the new coordinates of that point:
$$(x, y) = f(u,v)$$
where: $u, v$ are source image point coordinates,
$x, y$ are destination (distorted) image
coordinates and $f()$ is distortion function.
This function answers the question _where does this source point go in the destination image?_

If we take each pixel of the source image and 'move' it to its new location, we get the distorted image. This is
called **forward (direct) pixel mapping**.

But it has a problem. Pixels have integer coordinates, while the function value can be fractional. If we round the
coordinates, some destination pixels get no color at all and appear as 'holes', and several source pixels can land on
the same destination pixel, where only the last color is kept.

The solution is **reverse pixel mapping**.

## Reverse pixel mapping

Instead of looking for the new location of each source pixel, we take the inverse of $f()$:
$$(u, v) = f_{inv}(x, y)$$

This function answers the question _where in the source image does this destination pixel come from?_

Now we loop through every destination pixel and look up its color in the source image. Every pixel gets exactly one
color, so there are no holes and no overlaps.

This raises another problem, covered in [Pixel Color Lookup](/guide/basic-concepts/pixel-color-lookup): the source
location is usually between pixels.

::: tip
How the size of the destination image is chosen is explained in
[Virtual Viewport](/guide/basic-concepts/virtual-viewport).
:::

---

## Links

- [General Distortion Techniques](https://www.imagemagick.org/Usage/distorts/#summary) at ImageMagick docs.
