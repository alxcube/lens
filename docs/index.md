---
# https://vitepress.dev/reference/default-theme-home-page
layout: home
markdownStyles: false

hero:
  name: "L E N S"
  text: "JavaScript library for image distortions"
  tagline: with ImageMagick algorithms
  image:
    src: /images/lens-logo.png
    alt: LENS
  actions:
    - theme: brand
      text: Get Started
      link: /guide/what-is-lens
    - theme: alt
      text: Examples
      link: /examples/
    - theme: alt
      text: Playground
      link: https://alxcube.github.io/lens-playground

gallery:
  - title: Affine · SRT
    text: Scale, rotate, shear and move, by matrix, angles or control points.
    image: /images/home/srt.webp
    link: /guide/distortions/affine
  - title: Perspective
    text: Correct or add perspective with four pairs of points.
    image: /images/home/perspective.webp
    link: /guide/distortions/perspective
  - title: Bilinear
    text: Map any quadrilateral, forward or reverse.
    image: /images/home/bilinear.webp
    link: /guide/distortions/bilinear
  - title: Polynomial
    text: Fit a polynomial of order 1 to 5 to many control points.
    image: /images/home/polynomial.webp
    link: /guide/distortions/polynomial
  - title: Arc
    text: Bend the image into an arc, a ring or a full circle.
    image: /images/home/arc.webp
    link: /guide/distortions/arc
  - title: Barrel
    text: Add or correct lens barrel and pincushion distortion.
    image: /images/home/barrel.webp
    link: /guide/distortions/barrel
  - title: Polar · DePolar
    text: Wrap the image around a centre, or unroll it back.
    image: /images/home/polar.webp
    link: /guide/distortions/polar
  - title: Cylinder
    text: Wrap onto a cylinder, or flatten a label off one.
    image: /images/home/cylinder.webp
    link: /guide/distortions/cylinder
  - title: Shepards
    text: Drag control points as on a rubber sheet.
    image: /images/home/shepards.webp
    link: /guide/distortions/shepards

lensFeatures:
  - title: ImageMagick distortions
    details: Every <code>-distort</code> method of ImageMagick except Resize, with its arguments, defaults and edge cases.
    link: /guide/distortions/
    linkText: Distortions
    icon: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7c6-4 12-4 18 0M3 12.5c6-4 12-4 18 0M3 18c6-4 12-4 18 0"/><path d="M7 4.6v15M12 3.5v13.6M17 4.6v15"/></svg>'
  - title: EWA resampling and filters
    details: Elliptical weighted average resampling with all ImageMagick resample filters, for sharp, alias-free results.
    link: /guide/basic-concepts/ewa-resampling-and-filters
    linkText: Resampling
    icon: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="12" rx="9.5" ry="5" transform="rotate(-30 12 12)"/><ellipse cx="12" cy="12" rx="5" ry="2.4" transform="rotate(-30 12 12)"/><circle cx="12" cy="12" r="0.8" fill="currentColor"/></svg>'
  - title: Interpolation and virtual pixels
    details: ImageMagick's interpolation methods, and virtual pixel methods for everything outside the source image.
    link: /guide/basic-concepts/pixel-color-lookup
    linkText: Color lookup
    icon: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="8" height="8" rx="1"/><rect x="13" y="3" width="8" height="8" rx="1" stroke-dasharray="2.5 2"/><rect x="3" y="13" width="8" height="8" rx="1" stroke-dasharray="2.5 2"/><rect x="13" y="13" width="8" height="8" rx="1" stroke-dasharray="2.5 2"/></svg>'
  - title: Verified against ImageMagick
    details: A compare tool runs Lens and ImageMagick on the same images and checks the results pixel by pixel, in CI.
    link: /guide/what-is-lens#fidelity-to-imagemagick
    linkText: Fidelity
    icon: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/></svg>'
  - title: Browser and Node.js
    details: Canvases in the browser, raw RGBA pixels anywhere (sharp, pngjs, Jimp), on the CPU or on the GPU with WebGPU. No dependencies, written in TypeScript.
    link: /guide/getting-started
    linkText: Get started
    icon: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="14" rx="2"/><path d="M8 21h8M9.5 8.5 7 11l2.5 2.5M14.5 8.5 17 11l-2.5 2.5"/></svg>'
  - title: Viewport and best fit
    details: Keep the source size, fit the whole result, or render any region, with ImageMagick's page offsets.
    link: /guide/basic-concepts/virtual-viewport
    linkText: Viewport
    icon: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2v14a2 2 0 0 0 2 2h14"/><path d="M18 22V8a2 2 0 0 0-2-2H2"/></svg>'
gpuSpeedups:
  - title: Arc 360°, EWA
    cpu: 15.2 s
    gpu: 142 ms
    times: 107
  - title: Perspective, EWA
    cpu: 8.7 s
    gpu: 102 ms
    times: 85
  - title: SRT 30°, point resampler
    cpu: 3.3 s
    gpu: 80 ms
    times: 41
---

<script setup>
import { withBase } from "vitepress";
import { VPFeatures } from "vitepress/theme";
</script>

<section class="home-section">
  <h2 class="home-heading">Try it live</h2>
  <p class="home-lead">
    Lens runs right here, in your browser. Pick a distortion and drag the sliders: the preview uses point sampling,
    the final image EWA resampling.
  </p>
  <HomeDemo />
</section>

<section class="home-section">
  <h2 class="home-heading">Every ImageMagick distortion</h2>
  <p class="home-lead">The same test card, distorted by Lens.</p>
  <HomeGallery :items="$frontmatter.gallery" />
</section>

<section class="home-section home-section--flush">
  <h2 class="home-heading">What's inside</h2>
</section>

<VPFeatures class="home-features" :features="$frontmatter.lensFeatures" />

<section class="home-section">
  <h2 class="home-heading">Faster on the GPU <span class="home-badge">New in 2.2</span></h2>
  <p class="home-lead">
    Set <code>backend: "gpu"</code> and the same distortion runs as WebGPU compute shaders, in the browser and in
    Node.js: every output pixel at once. Where the GPU can't run it, Lens runs it on the CPU and says so in the result.
  </p>
  <div class="home-code">
    <div class="home-code-snippet vp-doc">

::: code-group

```ts [Browser]
import { Canvas, distort } from "@alxcube/lens";
import { registerGpuBackend } from "@alxcube/lens/gpu";

registerGpuBackend();

const image = await Canvas.createFromUrl("photo.jpg");
const result = await distort(image, "Arc", [360], {
  backend: "gpu", // or "auto": the GPU where it pays off
});
console.log(result.backend); // "gpu", or "cpu" with a fallbackReason
```

```ts [Node.js]
import { distort } from "@alxcube/lens";
import { registerGpuBackend } from "@alxcube/lens/gpu";
import { create } from "webgpu";

registerGpuBackend();
const gpu = create([]); // Dawn, from the webgpu package

const result = await distort(pixels, "Arc", [360], {
  backend: "gpu",
  gpu,
});
```

:::

<p class="home-code-more"><a :href="withBase('/guide/gpu')">GPU backend guide →</a></p>

  </div>
  <figure class="home-gpu-speedups">
    <ul>
      <li v-for="row in $frontmatter.gpuSpeedups" :key="row.title">
        <span class="home-gpu-times">{{ row.times }}×</span>
        <span class="home-gpu-title">{{ row.title }}</span>
        <span class="home-gpu-ms">CPU {{ row.cpu }} → GPU {{ row.gpu }}</span>
      </li>
    </ul>
    <figcaption>
      4096 × 4096 output, RTX 4070 laptop GPU with device and shader ready, against Lens on one CPU thread.
      <a :href="withBase('/guide/gpu#when-it-pays-off')">All numbers →</a>
    </figcaption>
  </figure>
  </div>
</section>

<section class="home-section">
  <h2 class="home-heading">A few lines of code</h2>
  <div class="home-code">
    <div class="home-code-snippet vp-doc">

::: code-group

```ts [Browser]
import { Canvas, distort } from "@alxcube/lens";

const image = await Canvas.createFromUrl("test-card.jpg");
const { image: result } = await distort(image, "Arc", [150]);

// result.getResource() is an OffscreenCanvas
```

```ts [Node.js]
import { distortUnwrap } from "@alxcube/lens";

// pixels: { width, height, data } with raw RGBA,
// e.g. from sharp, pngjs or Jimp
const result = await distortUnwrap(pixels, "Arc", [150]);
```

:::

<p class="home-code-more"><a :href="withBase('/guide/getting-started')">Getting started →</a></p>

  </div>
  <figure class="home-code-result">
    <img :src="withBase('/images/home/arc.webp')" alt="Test card bent into an arc" loading="lazy" />
    <figcaption><code>"Arc", [150]</code></figcaption>
  </figure>
  </div>
</section>

<style>
:root {
  --vp-home-hero-name-color: transparent;
  --vp-home-hero-name-background: -webkit-linear-gradient(325deg, rgba(20,100,167,1) 0%, rgba(149,122,10,1) 49%, rgba(108,23,171,1) 100%);
}
</style>
