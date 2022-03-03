<template>
<VContainer tag="article">
  <h1 class="mb-4">Virtual Pixels And Matte</h1>

  <h3>Virtual Pixels and Tiling</h3>

  <p>
    The distortion mapped point may not hit the actual source image, but somewhere beside it,
    or even a lot way from the actual image. The solution to this is to pretend the source
    image surrounded by an 'infinite' or 'virtual' surface, which is defined by the current
    virtual pixel method setting. For details and examples of the
    effect of this setting see <a href="https://www.imagemagick.org/Usage/misc/#virtual-pixel" target="_blank">
    Virtual Pixel examples</a> at ImageMagick docs.
  </p>

  <p>
    This can be very useful for generating distorted, or even undistorted tile patterns of
    the source image.
  </p>

  <p>Lens currently supports following virtual pixel methods:</p>

  <ul>
    <li>
      <code><var>VirtualPixelMethod.BACKGROUND</var></code>: image's background color will be used as
      virtual pixel color.
    </li>

    <li>
      <code><var>VirtualPixelMethod.EDGE</var></code>: Color of the nearest image edge will be used.
    </li>

    <li>
      <code><var>VirtualPixelMethod.TILE</var></code>: Behaves like if image is infinitely tiled pattern in all
      directions.
    </li>

    <li>
      <code><var>VirtualPixelMethod.MIRROR</var></code>: Similar to tile but each next tile is 'mirrored' previous
      tile in all directions.
    </li>

    <li>
      <code><var>VirtualPixelMethod.RANDOM</var></code>: Use random pixel color from image.
    </li>

    <li>
      <code><var>VirtualPixelMethod.TRANSPARENT</var></code>: Use transparent color.
    </li>

    <li>
      <code><var>VirtualPixelMethod.BLACK</var></code>: Use black color.
    </li>

    <li>
      <code><var>VirtualPixelMethod.GRAY</var></code>: Use gray color.
    </li>

    <li>
      <code><var>VirtualPixelMethod.WHITE</var></code>: Use white color.
    </li>

    <li>
      <code><var>VirtualPixelMethod.HORIZONTAL_TILE</var></code>: The image is only tiled horizontally, while the
      virtual pixels above and below the tiles are set from the current image's background color. Useful for full circle
      <RouterLink :to="{name: 'tutorials.distortion.arc'}">Arc</RouterLink> distortion.
    </li>

    <li>
      <code><var>VirtualPixelMethod.HORIZONTAL_TILE_EDGE</var></code>: also tiles the image horizontally across the
      virtual space, but replicates the side edge pixels across the other parts of the
      virtual canvas space.
    </li>

    <li>
      <code><var>VirtualPixelMethod.VERTICAL_TILE</var></code>: Similarly the 'Vertical Tile' setting tiles the
      image vertically only, with the current background color used to fill in the sides of the image.
    </li>

    <li>
      <code><var>VirtualPixelMethod.VERTICAL_TILE_EDGE</var></code>: Tiles image vertically and replicates the side edge
      pixels across the rest of the virtual canvas space.
    </li>
  </ul>

  <h3 class="mt-4">Invalid Distortion Pixels (Matte)</h3>

  <p>
    Sometimes the distortion of a destination pixel does not even 'hit' the virtual tiled
    image! This generally happens when you distort the image using some type of
    3-dimensional space distortion method and the pixel 'vector' does not even hit the
    source plane in which the image lies. Basically the the result of the distortion
    becomes 'undefined' mathematically. In that case the color will be determined from
    the <code><var>matteColor</var></code> option.
  </p>

  <p>
    For example when you see 'sky' in a Perspective Distortion, the mathematics for
    determining the source image location became 'undefined' (actually it is defined, but
    it is not valid from a users forward viewing perspective). As such the `matteColor` is
    output for the 'sky'.
  </p>

  <p>
    Actually the
    <RouterLink :to="{name: 'tutorials.distortion.perspective'}">perspective</RouterLink> distortion algorithm also
    manages to include some 'anti-aliasing' information for pixels close to the horizon, though that is uncommon
    for such situations.
  </p>

  <hr>

  <h4 class="mt-4">Links</h4>

  <ul>
    <li>
      <a href="https://www.imagemagick.org/Usage/misc/#virtual-pixel" target="_blank">Virtual Pixels details</a> at
      ImageMagick docs.
    </li>

    <li>
      <a href="https://www.imagemagick.org/Usage/distorts/#distort_virtual" target="_blank">Virtual Pixels section</a>
      at ImageMagick Distort docs.
    </li>

    <li>
      <a href="https://www.imagemagick.org/Usage/distorts/#distort_invalid" target="_blank">Invalid Distortions Pixels section</a>
      at ImageMagick Distort docs.
    </li>
  </ul>
</VContainer>
</template>

<script>
export default {
  name: "VirtualPixelsAndMatte"
}
</script>