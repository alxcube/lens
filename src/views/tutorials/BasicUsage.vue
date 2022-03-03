<template>
<VContainer tag="article">
  <h1 class="mb-4">Basic Usage</h1>

  <h3 class="mb-3">Installation</h3>
  <h4 class="mb-2">Using npm</h4>

  <VueCodeHighlight>npm i @alxcube/lens</VueCodeHighlight>

  <h4 class="mb-2 mt-4">Using script tag</h4>

  <VueCodeHighlight language="html">
    &lt;script src="path/to/lens.min.js"&gt;&lt;/script&gt;
  </VueCodeHighlight>

  <h3 class="mt-4">Import</h3>

  <p>After Lens is installed, you can import it to your project:</p>

  <h4>ES2015 module</h4>

  <VueCodeHighlight language="JavaScript">
    import * as lens from '@alxcube/lens';
  </VueCodeHighlight>

  <h4>CommonJS module</h4>

  <VueCodeHighlight language="JavaScript">
    const lens = require('@alxcube/lens');
  </VueCodeHighlight>

  <h4>Global variable (browser only)</h4>

  <p>
    If you loaded Lens using <code>script</code> tag without using modules, Lens is available in global namespace as
    <code>lens</code>:
  </p>

  <VueCodeHighlight language="JavaScript">
    const {distort, Distortion} = lens;
  </VueCodeHighlight>

  <h3 class="mt-4">Browser support</h3>

  <p>
    Lens works in all modern browsers and is available in web-workers. With some polyfills it should work in all browsers
    with native canvas support. Below are list of polyfills needed for Lens to work in IE9:
  </p>

  <ul class="mb-4">
    <li>Map</li>
    <li>Promise</li>
    <li>Array.from()</li>
    <li>Array.prototype.includes()</li>
    <li>Array.prototype.fill()</li>
    <li>Object.values()</li>
    <li>Object.assign()</li>
    <li>Math.hypot()</li>
  </ul>

  <p>
    If you are using Webpack, to add polyfills you can install core-js:
  </p>

  <VueCodeHighlight>npm i -D core-js</VueCodeHighlight>

  <p>And then add polyfills imports to the top of your entry:</p>

  <VueCodeHighlight language="JavaScript">
    <pre>
      import "core-js/es/map";
      import "core-js/es/array/from";
      import "core-js/es/object/values";
      import "core-js/es/array/includes";
      import "core-js/es/promise";
      import "core-js/es/object/assign";
      import "core-js/es/array/fill";
      import "core-js/es/math/hypot";
    </pre>
  </VueCodeHighlight>

  <h3 class="mt-4">Usage</h3>

  <p>
    The general way of using Lens is through <a :href="`${$docsBaseUrl}/#distort`" target="_blank"><code>distort()</code></a> function. This function has two signatures:
  </p>

  <VueCodeHighlight language="typescript">
    <pre>
      function distort&lt;ConcreteAdapter extends ImageAdapter&lt;ConcreteAdapter&gt;&gt;(
          image: object|ImageAdapter&lt;ConcreteAdapter&gt;|Promise&lt;ImageAdapter&lt;ConcreteAdapter&gt;&gt;,
          distortion: Distortion|string,
          args: number[],
          options?: Partial&lt;DistortionOptions&gt;
      ): Promise&lt;DistortionResult&lt;ConcreteAdapter&gt;&gt;
    </pre>
  </VueCodeHighlight>

  <VueCodeHighlight language="typescript">
    <pre>
      function distort&lt;ConcreteAdapter extends ImageAdapter&lt;ConcreteAdapter&gt;&gt;(
          image: object|ImageAdapter&lt;ConcreteAdapter&gt;|Promise&lt;ImageAdapter&lt;ConcreteAdapter&gt;&gt;,
          distortion: ReversePixelMapper,
          options?: Partial&lt;DistortionOptions&gt;
      ): Promise&lt;DistortionResult&lt;ConcreteAdapter&gt;&gt;
    </pre>
  </VueCodeHighlight>

  <h4>Arguments</h4>

  <ul>
    <li class="mb-3">
      <code><var>image</var></code>: this can be instance of
      <RouterLink :to="{name: 'tutorials.basic-concepts.image-adapter'}"><code>ImageAdapter</code></RouterLink> interface (instance of
      <code>Canvas</code> class in browser), a <code>Promise</code> resolving such instance or instance of class, previously
      bound to image adapter factory: in browser environment these are <code>HTMLImageElement</code> (must be preloaded before
      passing), <code>HTMLCanvasElement</code>, <code>OffscreenCanvas</code>, <code>ImageBitmap</code>, <code>Blob</code>.
    </li>

    <li class="mb-3">
      <code><var>distortion</var></code>: for first signature it can be either one of <code>Distortion</code> enum members
      or string with name previously registered distortion factory under that name; for second signature this must be object
      implementing <a :href="`${$docsBaseUrl}/interfaces/ReversePixelMapper`" target="_blank"><code>ReversePixelMapper</code></a>
      interface which can be obtained from previously preformed distortion
      result or created using one of distortion factories.
    </li>

    <li class="mb-3">
      <code><var>args</var></code>: distortion arguments - array of floating point values, which are specific to chosen
      distortion. You can find arguments description on corresponding distortion docs page:
      <RouterLink :to="{name: 'tutorials.distortion.affine'}">Affine</RouterLink>,
      <RouterLink :to="{name: 'tutorials.distortion.perspective'}">Perspective</RouterLink>,
      <RouterLink :to="{name: 'tutorials.distortion.arc'}">Arc</RouterLink>
    </li>

    <li>
      <code><var>options</var></code>: <a :href="`${$docsBaseUrl}/#DistortionOptions`">distortion options</a>.

      <ul>
        <li class="mb-3">
          <code><var>asyncTimeout</var></code> <var>(number, default: 50)</var>: Time in milliseconds after which
          further pixel processing will be delayed. Must be greater than 0.
        </li>

        <li class="mb-3">
          <code><var>viewport</var></code> <var>(<a :href="`${$docsBaseUrl}/classes/Viewport`" target="_blank">Viewport</a>
          | 'bestFit' | true | null | <a :href="`${$docsBaseUrl}/#ViewportLiteral`" target="_blank">ViewportLiteral</a>, default: null)</var>:
          output image <RouterLink :to="{name: 'tutorials.basic-concepts.virtual-viewport'}">virtual viewport</RouterLink>.
          Specifies how output image viewport will be calculated: <br>
          - when set to <code>null</code> (default), input image viewport will be used as distorted image viewport; <br>
          - when set to <code>false</code> or <code>"bestFit"</code>, 'best-fit' viewport will be calculated to contain
          whole distorted image without paddings. If best-fit calculation is not supported by chosen distortion, input
          image's viewport will be used (ImageMagick equivalent: <code>+distort</code> option); <br>
          - when set to instance of <code>Viewport</code> class or <code>ViewportLiteral</code>, given viewport will be
          used as output image viewport (ImageMagick equivalent: <code>-define distort:viewport={geometry_string}</code>).
        </li>

        <li class="mb-3">
          <code><var>resampler</var></code> <var>("point" | "ewa" | boolean, default: "ewa")</var>: specifies which resampler
          will be used. When set to <code>"ewa"</code> or <code>true</code>, elliptical weighted average (EWA) resampler will
          be used, which is more slow but produces much better quality results. If set to <code>"point"</code> or
          <code>false</code> or if EWA resampling is not supported by distortion, simple interpolation resample will be used,
          which is faster but may produce aliasing artifacts. ImageMagick equivalent: <code>-filter Point</code>. <br>
          <em>See <RouterLink :to="{name: 'tutorials.basic-concepts.pixel-color-lookup'}">Pixel Color Lookup</RouterLink>
          for more info.</em>
        </li>

        <li class="mb-3">
          <code><var>filter</var></code> <var>(string | <a :href="`${$docsBaseUrl}/enums/FilterName`" target="_blank">
          FilterName</a> | <a :href="`${$docsBaseUrl}/interfaces/ResampleFilter`" target="_blank">ResampleFilter</a> |
          <a :href="`${$docsBaseUrl}/#FilterPreset`" target="_blank">FilterPreset</a>, default: FilterName.ROBIDOUX)</var>:
          resample filter for EWA resampler. Accepted values: <br>
          - <code>FilterName</code> enum member: inbuilt filter preset with given name will be used. (ImageMagick equivalent:
          <code>-filter {filter_name}</code>); <br>
          - <code>string</code>: previously registered filter preset name. Filter preset under that name will be used;
          <br>
          - object implementing <code>ResampleFilter</code> interface: will be used as resample filter directly; <br>
          - object declaring <code>FilterPreset</code>: provided filter settings will be used by
          <a :href="`${$docsBaseUrl}/classes/DefaultResampleFilter`" target="_blank"><code>DefaultResampleFilter</code></a>.
          <br>
          ImageMagick equivalent options for filter preset:
          <ul>
            <li class="mb-2">
              <code><var>filterFunctionFactory</var></code>:
              <code>-define filter:filter={function_name}</code>
            </li>

            <li class="mb-2">
              <code><var>filterFunctionFactoryArgs</var></code>:
              Depending on filter function: <br>
              <code>-define filter:b={b-spline_factor}</code>, <code>-define filter:c={keys_alpha_factor}</code> for CubicBC filter function.
              <br>
              <em>Other filter functions with parameters are currently not implemented in Lens.</em>
            </li>

            <li class="mb-2">
              <code><var>windowFunctionFactory</var></code>:
              <code>-define filter:window={function_name}</code>
            </li>

            <li class="mb-2">
              <code><var>support</var></code>:
              <code>-define filter:support={radius}</code>
            </li>
          </ul>
        </li>

        <li class="mb-3">
          <code><var>filterBlur</var></code> <var>(number, default: 1)</var>: Scale the X axis of the filter
          (and its window). Use &gt; 1.0 for blurry or &lt; 1.0 for sharp. This should only be used with Gaussian and
          Gaussian-like filters simple filters, or you may not get the expected results.
          <br>ImageMagick equivalent: <code>-define filter:blur={value}</code>
        </li>

        <li class="mb-3">
          <code><var>filterWindowSupport</var></code> <var>(number | null, default: null)</var>:
          Scale windowing function to this size instead. This causes the windowing (or self-windowing Lagrange filter)
          to act is if the support window is larger than what is actually supplied to the calling operator.
          The filter however is still clipped to the real support size given.
          If null this will equal the normal filter support size.
          <br>ImageMagick equivalent: <code>-define filter:win-support={radius}</code>
        </li>

        <li class="mb-3">
          <code><var>repage</var></code> <var>(boolean, [number, number], default: false)</var>: Changes output image
          viewport's origin offset after distortion. When set to <code>true</code>, resets viewport's offset to (0, 0);
          when set to <code>false</code>, doesn't change viewport offset; when set to <code>[x: number, y:
          number]</code>, applies given (x, y) offset to distorted image viewport after distortion process.
          <br>Image magick equivalent: <code>-repage {geometry}</code>, <code>+repage</code>.
        </li>

        <li class="mb-3">
          <code><var>matteColor</var></code> <var>(<a :href="`${$docsBaseUrl}/#Color`" target="_blank">Color</a>, default: [0, 0, 0, 0])</var>:
          Color for invalid pixel mappings,
          for which no real color can be calculated from source image.
          ImageMagick equivalent: <code>-mattecolor {color}</code>
        </li>

        <li class="mb-3">
          <code><var>outputScaling</var></code> <var>(number, default: 1)</var>: Output scaling factor for supersampling.
          Must be &gt;= 1. <em>See <RouterLink :to="{name: 'tutorials.basic-concepts.pixel-color-lookup'}">Pixel Color Lookup</RouterLink></em>.
          <br>ImageMagick equivalent: <code>-define distort:scale={N}</code> and <code>-resize {1/N}</code> after distort
          operator.
        </li>

        <li class="mb-3">
          <code><var>imageViewportOffset</var></code> <var>([number, number] | null, default: null)</var>: initial source
          image viewport offset. May impact on pixel mapping calculation.
          <br>ImageMagick equivalent: <code>-page {geometry}</code>
        </li>

        <li class="mb-3">
          <code><var>imageBackgroundColor</var></code> <var>(<a :href="`${$docsBaseUrl}/#Color`" target="_blank">Color</a> | null,
          default: null)</var>: sets image's background
          color. If null, default image adapter's background will be used, which is [0, 0, 0, 0] (transparent) for
          <code>Canvas</code> image adapter.
          <br>ImageMagick equivalent: <code>-background {color}</code>
        </li>

        <li class="mb-3">
          <code><var>imageVirtualPixelMethod</var></code>
          <var>(<a :href="`${$docsBaseUrl}/enums/VirtualPixelMethod`" target="_blank">VirtualPixelMethod</a> | null, default: null)</var>:
          sets image's <RouterLink :to="{name: 'tutorials.basic-concepts.virtual-pixels-and-matte'}">virtual pixel method</RouterLink>.
          When set to null, default image adapter's virtual pixel method will be used, which is
          <code><var>VirtualPixelMethod.TRANSPARENT</var></code> for <code>Canvas</code> image adapter.
          <br>ImageMagick equivalent: <code>-virtual-pixel {method}</code>
        </li>

        <li class="mb-3">
          <code><var>imageInterpolationMethod</var></code>
          <var>(<a :href="`${$docsBaseUrl}/enums/InterpolationMethod`" target="_blank">InterpolationMethod</a> | null, default: null)</var>:
          sets image's default color interpolation method. When set to null, default image adapter's interpolation method
          will be used, which is <code><var>InterpolationMethod.AVERAGE</var></code> for <code>Canvas</code> image adapter.
          <br>Currently implemented interpolation methods:
          <br>- <code><var>InterpolationMethod.AVERAGE</var></code>;
          <br>- <code><var>InterpolationMethod.AVERAGE_9</var></code>;
          <br>- <code><var>InterpolationMethod.AVERAGE_16</var></code>;
          <br>- <code><var>InterpolationMethod.INTEGER</var></code>;
          <br>- <code><var>InterpolationMethod.BACKGROUND</var></code>.
          <br>ImageMagick equivalent: <code>-interpolate {method}</code>.
        </li>
      </ul>
    </li>
  </ul>

  <h4>DistortionResult type</h4>

  <p>
    <code>distort()</code> function returns <code>Promise</code> of
    <a :href="`${$docsBaseUrl}/#DistortionResult`" target="_blank"><code>DistortionResult</code></a> object with following
    properties:
  </p>

  <ul>
    <li class="mb-3">
      <code><var>image</var></code>: instance of <code>ImageAdapter</code> interface which was used. In browser
      environment this will be instance of <code>Canvas</code> class.
    </li>

    <li class="mb-3">
      <code><var>distortion</var></code>: instance of <code>ReversePixelMapper</code> interface, representing distotrion,
      applied to image. Can be used to repeat distortion with same params to another image.
    </li>

    <li class="mb-3">
      <code><var>startTimestamp</var></code>: timestamp of distortion process start.
    </li>

    <li class="mb-3">
      <code><var>sndTimestamp</var></code>: timestamp of distortion process end.
    </li>

    <li class="mb-3">
      <code><var>duration</var></code>: number of milliseconds that distortion process have taken.
    </li>

    <li>
      <code><var>weightLookupTable</var></code>: optional property which is present only if distortion was made using
      EWA resampler. Represents weight lookup table, generated by given resample filter and can be used for debugging.
    </li>
  </ul>

  <h4 class="mt-4">SimpleExample</h4>

  <p>Below is simple usage example:</p>

  <VueCodeHighlight language="JavaScript">
    <pre>
      import {preloadHtmlImage, Distortion, distort} from '@alxcube/lens';

      preloadHtmlImage('path-to-img.png') // Preload input image from url
          .then(img => distort(img, Distortion.ARC, [180])) // Distort image into 180deg arc
          .then(result => result.image.getImageElement()) // Request distorted image as HTMLImageElement
          .then(distortedImg => document.body.appendChild(distortedImg)); // Append distorted image to &lt;body&gt;
    </pre>
  </VueCodeHighlight>

  <h4 class="mt-4">Complex example</h4>

  <p>Below is complex usage example, written in TypeScript for better understanding:</p>

  <VueCodeHighlight language="typescript">
    <pre>
      import {
        preloadHtmlImage, // Utility function for preloading images
        Distortion, // Enum of inbuilt distortion types
        distort, // General distortion function
        Canvas, // Image adapter for browser environment
        DistortionResult, // Distortion result object type
        VirtualPixelMethod, // Virtual pixel methods enum
        InterpolationMethod, // Color interpolation methods enum
        FilterName // Inbuilt resample filter presets enum
      } from '@alxcube/lens';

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
              // Distort using Perspective distortion
              return distort&lt;Canvas&gt;(
                  img,
                  Distortion.PERSPECTIVE,
                  controlPoints,
                  {
                      asyncTimeout: 100, // delay further processing every 100ms
                      viewport: 'bestFit', // calculate best-fit viewport to contain full distorted image,
                      resampler: true, // use EWA resampling
                      filter: FilterName.ROBIDOUX_SHARP, // use Robidoux sharp filter for EWA ellipse color weighting
                      repage: true, // reset distortion result origin offset to (0, 0)
                      matteColor: [255, 255, 0, 255], // yellow matte color
                      outputScaling: 2, // use supersampling with 2x factor
                      imageBackgroundColor: [0, 0, 255, 128], // semi-transparent blue background color
                      imageVirtualPixelMethod: VirtualPixelMethod.BACKGROUND, // use image background color for virtual pixels
                      imageInterpolationMethod: InterpolationMethod.AVERAGE_16 // use 16 neighbour pixel color to determine interpolated color
                  }
              );
          })
          .then((result: DistortionResult&lt;Canvas&gt;) => {
              console.log(result.startTimestamp);
              console.log(result.endTimestamp);
              console.log(result.duration);
              console.log(result.distortion);
              console.log(result.weightLookupTable);
              console.log(result.image.getViewport());

              // Get image adapter resource, which is OffscreenCanvas (or HTMLCanvasElement when OffscreenCanvas is not
              // supported by browser) in case of Canvas image adapter.
              result.image.getResource()
                      .then((resource: HTMLCanvasElement|OffscreenCanvas) => {
                          // Do something with canvas
                      });

              // Canvas class specific method: always returns promise of HTMLCanvasElement, even if original resource is
              // OffscreenCanvas. Canvas then can be added to DOM, for example.
              result.image.getCanvasElement()
                      .then((canvas: HTMLCanvasElement) => {
                          // Do something with HTML5 canvas element
                      });

              // Canvas class specific method: always returns OffscreenCanvas (when supported by browser). In general case
              // this will be original canvas resource, used by image adapter.
              result.image.getOffscreenCanvas()
                      .then((canvas: OffscreenCanvas) => {
                          // Do something with offscreen canvas (if supported
                          // by browser)
                      });

              // Canvas class specific method: returns promise of HTMLImageElement which is already preloaded and has
              // correct dimensions.
              result.image.getImageElement()
                      .then((img: HTMLImageElement) => {
                          // Do something with image element
                      });

              // Canvas class specific method: returns promise of image Blob.
              result.image.getBlob('image/jpeg')
                      .then((blob: Blob) => {
                          // Do something with blob
                      });
          });
    </pre>
  </VueCodeHighlight>
  
  <p>
    More examples can be found in 'Examples' menu section.
  </p>

  <h3 class="mt-4">Some other useful functions</h3>

  <h4 class="mt-3">createInstance(options)</h4>

  <p>
    <a :href="`${$docsBaseUrl}/#createInstance`" target="_blank"><code>createInstance(options)</code></a>
    function accepts options object and returns <a :href="`${$docsBaseUrl}/classes/Lens`" target="_blank"><code>Lens</code></a>
    class instance object.
    Provided options are set as defaults for all distortions, performed using instance's <code>distort()</code> method,
    which has same signatures as <code>distort()</code> function.
  </p>

  <VueCodeHighlight language="JavaScript">
    <pre>
      import {createInstance, preloadHtmlImage, Distortion, VirtualPixelMethod} from '@alxcube/lens';

      const instance = createInstance({
          imageBackgroundColor: [255, 255, 255, 255],
          imageVirtualPixelMethod: VirtualPixelMethod.HORIZONTAL_TILE
      });

      preloadHtmlImage('image.png').then(img => instance.distort(img, Distortion.ARC, [360]))
        .then(result => {/* ... */});
    </pre>
  </VueCodeHighlight>

  <h4 class="mt-3">preloadHtmlImage(src)</h4>

  <p>
    <a :href="`${$docsBaseUrl}/#preloadHtmlImage`" target="_blank"><code>preloadHtmlImage(src)</code></a>
    function accepts image src string and returns promise of <code>HTMLImageElement</code>
  </p>

  <VueCodeHighlight language="JavaScript">
    <pre>
      import {preloadHtmlImage} from '@alxcube/lens';

      preloadHtmlImage('image.png').then(img => {
        console.log(image.width);
        console.log(image.height);
      });
    </pre>
  </VueCodeHighlight>
</VContainer>
</template>

<script>
import {highlightsCode} from "@/views/examples/highlightsCode";
import 'prism-es6/components/prism-typescript.min';

export default {
  name: "BasicUsage",

  mixins: [
      highlightsCode,
  ]
}
</script>

<style scoped>
::v-deep code[class*="language"] {
  background-color: transparent!important;
}
</style>