# Lens

[![CI](https://github.com/alxcube/lens/actions/workflows/ci.yml/badge.svg?branch=master)](https://github.com/alxcube/lens/actions/workflows/ci.yml)

Lens is pure javascript library for image distortions using algorithms from [ImageMagick](https://imagemagick.org).

Browser and Node.js are supported out of the box, with no extra packages: in browsers Lens works with canvases,
and anywhere (Node.js, browsers, Web Workers) it works with raw RGBA image data (`{ width, height, data }`, such as
`ImageData`, [sharp](https://www.npmjs.com/package/sharp) raw output or [pngjs](https://www.npmjs.com/package/pngjs)
images, or a [Jimp](https://www.npmjs.com/package/jimp) image's `bitmap`). [Lens-Jimp](https://www.npmjs.com/package/@alxcube/lens-jimp)
supports Lens 2.0.x only and isn't needed with 2.1 and later.

Since 2.2, Lens can also run distortions on the GPU with WebGPU (`backend: "gpu"`, registered from
`@alxcube/lens/gpu`), with a visible fallback to the CPU. See the [GPU backend guide](https://alxcube.github.io/lens/guide/gpu).

Detailed docs located here: [Lens Docs](https://alxcube.github.io/lens)
