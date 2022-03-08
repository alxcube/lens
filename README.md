# Lens

## Introduction

Lens is pure javascript library for image distortions using algorithms from [ImageMagick](https://imagemagick.org).

It can be used in all browsers that support HTML5 canvas and in Node.js. While browsers usage supported out of the box,
you will need some third party library that provides pixel manipulation to use Lens in Node (e.g.
[Jimp](https://www.npmjs.com/package/jimp)). Lens also works in web workers.

If you are familiar with ImageMagick distortions, it will be very easy for you to use Lens.

## Features

* Distortions:
    * Affine
    * Perspective
    * Arc
* Resampling:
    * Elliptical Weighted Average resampling
    * Supersampling
    * Interpolated color lookup
* Resampling filters
* Virtual Pixels support

## Installation

#### Using npm
```
npm i @alxcube/lens
```

#### Using `script` tag

```html
<script src="path-to-lens/lens.min.js"></script>
```

## Basic usage

```typescript
import {preloadHtmlImage, Distortion, distort, Canvas, DistortionResult} from '@alxcube/lens';

// Exapmle image url (100px x 100px)
const imgUrl = 'path-to-img-100x100.png';

// Map image points to new locations in distorted image
const controlPoints = [
  0, 0, 0, 0, // Don't Move point (0, 0)
  99, 0, 65, 20, // Move point (99, 0) -> (65, 20)
  99, 99, 65, 79, // Move point (99, 99) -> (65, 79)
  0, 99, 0, 99 // Don't move point (0, 99)
];

preloadHtmlImage(imgUrl)
    .then((img: HTMLImageElement) => {
        // Distort using Perspective distortion with best fit output viewport
        return distort<Canvas>(
            img,
            Distortion.PERSPECTIVE,
            controlPoints,
            {
                viewport: 'bestFit'
            }
        );
    })
    .then((result: DistortionResult<Canvas>) => {
        console.log(result.startTimestamp);
        console.log(result.endTimestamp);
        console.log(result.duration);
        console.log(result.distortion);
        console.log(result.weightLookupTable);
        console.log(result.image.getViewport());
        
        result.image.getResource()
                .then((resource: HTMLCanvasElement|OffscreenCanvas) => {
                    // Do something with canvas
                });
        
        result.image.getCanvasElement()
                .then((canvas: HTMLCanvasElement) => {
                    // Do something with HTML5 canvas element
                });
        
        result.image.getOffscreenCanvas()
                .then((canvas: OffscreenCanvas) => {
                    // Do something with offscreen canvas (if supported
                    // by browser)
                });
        
        result.image.getImageElement()
                .then((img: HTMLImageElement) => {
                    // Do something with image element
                });
        
        result.image.getBlob('image/jpeg')
                .then((blob: Blob) => {
                    // Do something with blob
                });
    });
```

## Documentation

Detailed documentation is available [here](https://alxcube.github.io/lens/tutorials)

## Browser support

Lens supports all browsers that support HTML5 canvas pixel manipulations using [ImageData](https://developer.mozilla.org/en-US/docs/Web/API/ImageData)
object. However, Lens uses some modern ES features that you may need to polyfill:
* Map
* Promise
* Array.from()
* Array.prototype.includes()
* Array.prototype.fill()
* Object.values()
* Object.assign()
* Math.hypot()

There also may be some limitations on image size depending on browser.

## Node.js

To use Lens in Node.js you need some image processing library.
You can use [Jimp](https://www.npmjs.com/package/jimp) with [Lens Jimp adapter](https://www.npmjs.com/package/@alxcube/lens-jimp).

## Future work

* Implement other ImageMagick distortions:
    * Bilinear (forward and reverse)
    * Polynomial
    * Polar
    * DePolar
    * Barrel
    * BarrelInverse
    * Cylinder To Plane
    * Plane To Cylinder
    * Shepards
* Add more weighting functions and filter presets
* Add more interpolation methods
* Add more virtual pixel methods
    