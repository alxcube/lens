# ImageAdapter interface

Lens is designed to work both in the browser environment and in Node.js.

`ImageAdapter` is common interface to perform image distortions using
underlying image manipulation APIs. The general purpose of `ImageAdapter`
is to provide per-pixel access to image data.

There is built-in `Canvas` adapter for browser environment
