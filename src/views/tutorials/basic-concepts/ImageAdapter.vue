<template>
<VContainer tag="article">
  <h1 class="mb-4">ImageAdapter Interface</h1>

  <p>
    <code>ImageAdapter</code> interface is designed to provide all necessary methods for image distortion using Lens.
    Out of the box Lens has <code>Canvas</code> class that implements <code>ImageAdapter</code> interface for browser
    environment. It supports <code>HTMLCanvasElement</code> and <code>OffscreenCanvas</code> as image resource and has
    some convenient static methods for creating instances from <code>HTMLImageElement</code>, <code>ImageBitmap</code>
    or <code>Blob</code>. It also has convenient methods to get distorted image as <code>HTMLImageElement</code>,
    <code>HTMLCanvasElement</code>, <code>OffscreenCanvas</code> or <code>Blob</code>.
  </p>

  <p>
    There are also <a href="https://www.npmjs.com/package/@alxcube/lens-jimp" target="_blank">Lens-Jimp</a> package
    which is ImageAdapter implementation for Node.js using
    <a href="https://www.npmjs.com/package/jimp" target="_blank">Jimp</a> library.
  </p>

  <h3 class="mb-4">AbstractImageAdapter class</h3>

  <p>
    If you want to create adapter for some other graphics library, the easiest way is to extend
    <code>AbstractImageAdapter</code> class, which already supports
    <RouterLink :to="{name: 'tutorials.basic-concepts.virtual-pixels-and-matte'}">virtual pixels</RouterLink> and
    color interpolation methods.
  </p>

  <p>
    All you need is to implement following methods:
  </p>

  <h4>constructor()</h4>

  <p>In constructor you should call parent constructor with image width and height as arguments.</p>

  <h4>getImagePixelColor(x: number, y: number): Color</h4>

  <p>
    This method should return pixel color at given pixel coordinates.
  </p>

  <h4>setImagePixelColor(x: number, y: number, color: Color): any</h4>

  <p>This method should set pixel color at given coordinates.</p>

  <h4>getAverageColor(): Color</h4>

  <p>
    This method should return average color of whole image. Usually that's enough to resize image to 1x1 px size
    and return color of that pixel.
  </p>

  <h4>resize(width: number, height: number): Promise&lt;YourAdapter&gt;</h4>

  <p>This method should return promise of instance of your adapter, resized to given width and height.</p>

  <h4>prepareBlank(width: number, height: number): Promise&lt;YourAdapter&gt;</h4>

  <p>
    This method should return promise of new instance of your adapter with blank resource of given size, which will be
    a 'canvas' for distorted image.
  </p>

  <h4>commit(): Promise&lt;Concrete&gt;</h4>

  <p>
    This method is called after distortion process is complete. You can commit pixel data changes to your resource here.
    For example, in <code>Canvas</code> class <code>ImageData</code> object is put onto canvas context. <br>
    If you don't need to perform such operation, you can simply return <code>Promise.resolve(this)</code>.
  </p>

  <h4>getResource(): Promise&lt;YourResource&gt;</h4>

  <p>
    This method should return promise of your image resource so you could access actual distorted image.
  </p>

  <p class="mt-4">
    See <a :href="`${$docsBaseUrl}/classes/Canvas`" target="_blank"><code>Canvas</code></a> class source for better
    understanding.
  </p>

  <h3>Binding resource classes to adapter factories</h3>

  <p>
    Instead of manual instantiating adapter class, you can bind adapter factory function to resource type (constructor)
    and pass objects of that class directly to <code>distort()</code> function. Internally that resource object wil be
    passed to corresponding adapter factory function as argument. Factory function must return either corresponding
    adapter instance or promise that resolves such instance.
  </p>

  <p>
    In browser environment there are out-of-the-box bindings for <code>HTMLCanvasElement</code>,
    <code>OffscreenCanvas</code>, <code>HTMLImageElement</code>, <code>ImageBitmap</code> and <code>Blob</code>, so you
    can pass objects of that classes to distort() function directly:
  </p>

  <VueCodeHighlight language="JavaScript">
    <pre>
      import {distort, Distortion, Canvas} from '@alxcube/lens';

      const canvas = new OffscreenCanvas(100, 100);
      // ...
      // Draw something on canvas
      // ...

      // Manual adapter instantiation
      distort(new Canvas(canvas), Distortion.ARC, [180]).then(result => {
        console.log(result.image instanceof Canvas); // true
      });

      // Implicit instantiation by factory binding
      distort(canvas, Distortion.AFFINE, [0, 0, 100, 100]).then(result => {
        console.log(result.image instanceof Canvas); // true
      });
    </pre>
  </VueCodeHighlight>

  <h4 class="mt-3">Binding example</h4>

  <p>
    You can find binding example below. This is actually part of Lens codebase, so you don't need to write it by
    yourself, but may refer to it to bind your own adapter's factory to its resource type.
  </p>

  <VueCodeHighlight language="JavaScript">
    <pre>
      import {bindImageAdapterFactory, Canvas} from '@alxcube/lens';

      bindImageAdapterFactory(OffscreenCanvas, canvas => new Canvas(canvas));
    </pre>
  </VueCodeHighlight>
</VContainer>
</template>

<script>
import {highlightsCode} from "@/views/examples/highlightsCode";

export default {
  name: "ImageAdapter",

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