<template>
<VContainer tag="article">
  <h1 class="mb-4">Reverse Pixel Mapping</h1>

  <p>Reverse pixel mapping is image distortion technique that is used by Lens.</p>

  <p>
    Let's think about distortion as about mathematical function (well, actually it is).
    This functions parameters are source image point coordinates, and the function value
    is new coordinates of that point:
    <code>(x, y) = f(u,v)</code>,
    where:
    <code><var>u</var></code>, <code><var>v</var></code> are source image point coordinates,
    <code><var>x</var></code>, <code><var>y</var></code> are destination (distorted) image
    coordinates and <code><var>f()</var></code> is distortion function.
    This function answers the question <em>What is the new location of given point in
    destination image?</em>
  </p>

  <p>
    So now if we take each pixel of source image and 'move' it to it's new location — we
    will get distorted image. This is called <strong>Forward (Direct) Pixel Mapping</strong>.
  </p>

  <p>
    But if we do so — we will face a problem. Our image is made of pixels, and pixel
    can have only integer coordinates. But our function value may be fractional. And
    then if we round the coords, it will result that some pixels of destination image
    won't get color value and will appear to be 'holes'. And also some pixels coords
    after rounding may have the same position, so in resulting image such pixels will
    cover each other, and only the last color will be present.
  </p>

  <p>The solution of that problem is technique called <strong>Reverse Pixel Mapping</strong>.</p>

  <p>
    Instead of looking for new pixel locations in destination image, we can take an
    inverse function of <code><var>f()</var></code>:<br>
    <code>(u, v) = f<sub>inv</sub>(x, y)</code>
  </p>

  <p>
    This function answers the question <em>From which location of source image we should
    'move' pixel to given point?</em>
  </p>

  <p>
    So now we can loop through each pixel in the destination image and find appropriate
    color in the source image. Thus we can be sure that every pixel will have one and
    only one color, so there will be no holes and covered pixels.
  </p>

  <p>
    But this method leads to the other problem that is covered in
    <RouterLink :to="{name: 'tutorials.basic-concepts.pixel-color-lookup'}">Pixel Color Lookup</RouterLink>.
  </p>

  <p>
    You may wonder how we should know the dimensions of destination image. This is
    explained in <RouterLink :to="{name: 'tutorials.basic-concepts.virtual-viewport'}">Virtual Viewport</RouterLink>.
  </p>

  <hr>
  <h4 class="mt-4">Links</h4>
  <ul>
    <li>
      <a href="https://www.imagemagick.org/Usage/distorts/#summary" target="_blank">General Disrotion Techniques</a>
      at ImageMagick docs.
    </li>
  </ul>
</VContainer>
</template>

<script>
export default {
  name: "ReversePixelMapping"
}
</script>