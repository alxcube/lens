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
        text: "Guide",
        items: [
          { text: "Installation", link: "/installation" },
          { text: "Image distortion", link: "/distortion" },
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
          { text: "Markdown Examples", link: "/markdown-examples" },
          { text: "Runtime API Examples", link: "/api-examples" },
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
