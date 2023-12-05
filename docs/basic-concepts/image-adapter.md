# ImageAdapter interface

Lens is designed to work both in the browser environment and in Node.js.

`ImageAdapter` is common interface to perform image distortions using
underlying image manipulation APIs.

Responsibilities of `ImageAdapter` are the following:

- Provide per-pixel access to image data.
- Store information about image virtual viewport, color interpolation method, virtual pixel method, quantum range
  and background color.
- Color interpolation.
- Virtual pixels behavior.
- Create new instance with empty resource which will be used as distortion result image.
- Scale image resource.

There is built-in `Canvas` adapter for browser environment, which supports `HTMLCanvasElement` and `OffscreenCanvas`
as underlying image resources.

For Node there is Jimp adapter.

[//]: # "TODO link to jimp adapter"
[//]: # "TODO describe how to write own adapter"
