# ImageAdapter interface

Lens is designed to work both in the browser environment and in Node.js.

`ImageAdapter` is common interface to perform image distortions using
underlying image manipulation APIs.

Responsibilities of `ImageAdapter` are the following:

- provide per-pixel access to image data.
- store information about image virtual viewport, color interpolation method, virtual pixel method, quantum range
  and background color.
- create new instance with empty resource which will be used as distortion result image.
- scale image resource.

There is built-in `Canvas` adapter for browser environment
