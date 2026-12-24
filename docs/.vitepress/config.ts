import { resolve } from "path";
import { defineConfig } from "vitepress";

// https://vitepress.dev/reference/site-config
export default defineConfig({
  base: "/lens/",
  title: "Lens Docs",
  description: "Lens documentation website",
  lastUpdated: true,
  head: [
    ["link", { rel: "icon", href: "/lens/favicon.ico" }],
    [
      "script",
      {
        async: "",
        src: "https://www.googletagmanager.com/gtag/js?id=G-4M67YJ6JL3",
      },
    ],
    [
      "script",
      {},
      `window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());
      gtag('config', 'G-4M67YJ6JL3');`,
    ],
  ],
  themeConfig: {
    search: {
      provider: "local",
    },
    logo: "/images/lens-logo-96x96.png",
    // https://vitepress.dev/reference/default-theme-config
    nav: [
      { text: "Home", link: "/" },
      { text: "Guide", link: "/guide/" },
      { text: "API", link: "/api/" },
      { text: "Examples", link: "/examples/" },
    ],

    sidebar: {
      "/guide/": [
        {
          text: "Introduction",
          items: [
            { text: "What is Lens?", link: "/guide/what-is-lens" },
            { text: "Getting Started", link: "/guide/getting-started" },
          ],
        },
        {
          text: "Basic Concepts",
          link: "/guide/basic-concepts/",
          items: [
            {
              text: "Reverse Pixel Mapping",
              link: "/guide/basic-concepts/reverse-pixel-mapping",
            },
            {
              text: "Pixel Color Lookup",
              link: "/guide/basic-concepts/pixel-color-lookup",
            },
            {
              text: "EWA Resampling and Filters",
              link: "/guide/basic-concepts/ewa-resampling-and-filters",
            },
            {
              text: "Virtual Pixels and Matte",
              link: "/guide/basic-concepts/virtual-pixels-and-matte",
            },
            {
              text: "Virtual Viewport",
              link: "/guide/basic-concepts/virtual-viewport",
            },
          ],
        },
        {
          text: "Distortions",
          link: "/guide/distortions/",
          items: [
            { text: "Affine", link: "/guide/distortions/affine" },
            { text: "Arc", link: "/guide/distortions/arc" },
            { text: "Perspective", link: "/guide/distortions/perspective" },
            { text: "Polynomial", link: "/guide/distortions/polynomial" },
            {
              text: "ScaleRotateTranslate",
              link: "/guide/distortions/scale-rotate-translate",
            },
            { text: "RigidAffine", link: "/guide/distortions/rigid-affine" },
            { text: "Bilinear", link: "/guide/distortions/bilinear" },
            { text: "Barrel", link: "/guide/distortions/barrel" },
            { text: "Polar", link: "/guide/distortions/polar" },
            { text: "Cylinder", link: "/guide/distortions/cylinder" },
            { text: "Shepards", link: "/guide/distortions/shepards" },
            { text: "Grid (table)", link: "/guide/distortions/grid" },
          ],
        },
        {
          text: "Other",
          items: [
            { text: "GPU Backend", link: "/guide/gpu" },
            {
              text: "Supported ImageMagick Features",
              link: "/guide/supported-imagemagick-features",
            },
            { text: "Cheatsheet", link: "/guide/cheatsheet" },
            { text: "Upgrade to v2.1", link: "/guide/upgrade-to-v2.1" },
            { text: "Migrate from v1", link: "/guide/migrate-from-v1" },
          ],
        },
      ],

      "/api/": [
        {
          text: "API",
          items: [
            { text: "Types", link: "/api/types" },
            { text: "Distortion", link: "/api/distortion-api" },
            { text: "Viewport", link: "/api/viewport" },
            { text: "Canvas", link: "/api/canvas" },
            { text: "ImageDataAdapter", link: "/api/image-data-adapter" },
            { text: "GridMapper", link: "/api/grid-mapper" },
            { text: "Utilities", link: "/api/utils" },
          ],
        },
        {
          text: "Enums",
          items: [
            { text: "Distortion", link: "/api/distortion" },
            { text: "VirtualPixelMethod", link: "/api/virtual-pixel-method" },
            { text: "InterpolationMethod", link: "/api/interpolation-method" },
            { text: "FilterName", link: "/api/filter-name" },
            {
              text: "WeightingFunctionName",
              link: "/api/weighting-function-name",
            },
          ],
        },
        {
          text: "Interfaces",
          items: [
            { text: "ImageAdapter", link: "/api/image-adapter" },
            { text: "ReversePixelMapper", link: "/api/reverse-pixel-mapper" },
            { text: "ResampleFilter", link: "/api/resample-filter" },
            { text: "WeightingFunction", link: "/api/weighting-function" },
            { text: "Pool", link: "/api/pool" },
          ],
        },
        {
          text: "Other",
          items: [{ text: "Changelog", link: "/api/changelog" }],
        },
      ],

      "/examples/": [
        {
          text: "Affine",
          items: [
            { text: "One Point Affine", link: "/examples/affine/one-point" },
            { text: "Two Points Affine", link: "/examples/affine/two-points" },
            {
              text: "Three Points Affine",
              link: "/examples/affine/three-points",
            },
          ],
        },
        {
          text: "Arc",
          items: [
            {
              text: "Drawing a Radiation Sign",
              link: "/examples/arc/draw-radiation-sign",
            },
            {
              text: "Arc Text",
              link: "/examples/arc/arc-text",
            },
          ],
        },
        {
          text: "Perspective",
          items: [
            {
              text: "Perspective Control",
              link: "/examples/perspective/perspective-control",
            },
            {
              text: "Drawing a 3D Box",
              link: "/examples/perspective/draw-3d-box",
            },
          ],
        },
        {
          text: "Polynomial",
          items: [
            {
              text: "Polynomial Distortion",
              link: "/examples/polynomial/polynomial-example",
            },
          ],
        },
        {
          text: "ScaleRotateTranslate",
          items: [
            {
              text: "ScaleRotateTranslate Distortion",
              link: "/examples/scale-rotate-translate/srt-example",
            },
          ],
        },
        {
          text: "RigidAffine",
          items: [
            {
              text: "Straightening a Scan with RigidAffine",
              link: "/examples/rigid-affine/straighten-scan",
            },
          ],
        },
        {
          text: "Bilinear",
          items: [
            {
              text: "Bilinear vs Perspective",
              link: "/examples/bilinear/bilinear-vs-perspective",
            },
          ],
        },
        {
          text: "Barrel",
          items: [
            {
              text: "Barrel Distortion",
              link: "/examples/barrel/barrel-example",
            },
          ],
        },
        {
          text: "Polar",
          items: [
            {
              text: "Polar Distortion",
              link: "/examples/polar/polar-example",
            },
          ],
        },
        {
          text: "Cylinder",
          items: [
            {
              text: "Cylinder Distortion",
              link: "/examples/cylinder/cylinder-example",
            },
          ],
        },
        {
          text: "Shepards",
          items: [
            {
              text: "Shepards Distortion",
              link: "/examples/shepards/shepards-example",
            },
          ],
        },
        {
          text: "Complex Drawing",
          items: [
            {
              text: "Drawing a 3D Cube",
              link: "/examples/complex-drawing/3d-cube",
            },
          ],
        },
      ],
    },

    socialLinks: [{ icon: "github", link: "https://github.com/alxcube/lens" }],
  },
  markdown: {
    math: true,
    config(md) {
      // markdown-it-mathjax3 serializes the SVG attribute as lowercase
      // `viewbox`. A full page load is fixed by the HTML parser, but after
      // client-side navigation Vue sets the attribute verbatim, the SVG has no
      // viewBox and formulas render huge. Restore the case.
      for (const rule of ["math_inline", "math_block"] as const) {
        const render = md.renderer.rules[rule];
        if (!render) continue;
        md.renderer.rules[rule] = (...args) =>
          render(...args).replace(/ viewbox=/g, " viewBox=");
      }
    },
  },
  vite: {
    resolve: {
      alias: {
        // Docs components (the home page demo) use Lens from the sources.
        "@alxcube/lens": resolve(__dirname, "../../src/index.ts"),
      },
    },
  },
});
