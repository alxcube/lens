import { resolve } from "path";
import { defineConfig } from "vitepress";

// https://vitepress.dev/reference/site-config
export default defineConfig({
  title: "Lens Docs",
  description: "Lens documentation website",
  themeConfig: {
    // https://vitepress.dev/reference/default-theme-config
    nav: [
      { text: "Home", link: "/" },
      { text: "Examples", link: "/markdown-examples" },
    ],

    sidebar: [
      {
        text: "Introduction",
        items: [
          { text: "What is Lens?", link: "/what-is-lens" },
          { text: "Getting Started", link: "/getting-started" },
        ],
      },
      {
        text: "Basic Concepts",
        items: [
          {
            text: "Reverse Pixel Mapping",
            link: "/basic-concepts/reverse-pixel-mapping",
          },
          {
            text: "Pixel Color Lookup",
            link: "/basic-concepts/pixel-color-lookup",
          },
          {
            text: "EWA Resampling and Filters",
            link: "/basic-concepts/ewa-resampling-and-filters",
          },
          {
            text: "Virtual Pixels and Matte",
            link: "/basic-concepts/virtual-pixels-and-matte",
          },
          {
            text: "Virtual Viewport",
            link: "/basic-concepts/virtual-viewport",
          },
          {
            text: "Image Adapter",
            link: "/basic-concepts/image-adapter",
          },
        ],
      },
      {
        text: "Distortions",
        items: [
          { text: "Affine", link: "/distortions/affine" },
          { text: "Arc", link: "/distortions/arc" },
          { text: "Perspective", link: "/distortions/perspective" },
        ],
      },
      {
        text: "Examples",
        items: [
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
    ],

    socialLinks: [
      { icon: "github", link: "https://github.com/vuejs/vitepress" },
    ],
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
