import { resolve } from "path";
import { defineConfig } from "vitepress";

// https://vitepress.dev/reference/site-config
export default defineConfig({
  title: "Lens Docs",
  description: "Lens documentation website",
  themeConfig: {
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
          items: [
            { text: "Affine", link: "/guide/distortions/affine" },
            { text: "Arc", link: "/guide/distortions/arc" },
            { text: "Perspective", link: "/guide/distortions/perspective" },
          ],
        },
        {
          text: "Other",
          items: [
            {
              text: "Supported ImageMagick Features",
              link: "/guide/supported-imagemagick-features",
            },
            { text: "Cheatsheet", link: "/guide/cheatsheet" },
          ],
        },
      ],

      "/api/": [
        {
          text: "API",
          items: [{ text: "distort()", link: "/api/distort" }],
        },
      ],

      "/examples/": [
        {
          text: "Affine",
          items: [
            { text: "One Point", link: "/examples/affine/one-point" },
            { text: "Two Points", link: "/examples/affine/two-points" },
            { text: "Three Points", link: "/examples/affine/three-points" },
          ],
        },
        {
          text: "Arc",
          items: [
            {
              text: "Drawing Radiation Sign",
              link: "/examples/arc/draw-radiation-sign",
            },
            {
              text: "Arc text",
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
              text: "Drawing 3D box",
              link: "/examples/perspective/draw-3d-box",
            },
          ],
        },
        {
          text: "Complex Drawing",
          items: [
            {
              text: "Drawing 3d Cube",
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
  },
  vite: {
    resolve: {
      alias: {
        "@alxcube/lens": resolve(__dirname, "../../"),
      },
    },
  },
});
