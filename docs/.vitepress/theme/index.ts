import type { Theme } from "vitepress";
import DefaultTheme from "vitepress/theme";
import HomeDemo from "./components/HomeDemo.vue";
import HomeGallery from "./components/HomeGallery.vue";
import "./custom.css";

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component("HomeDemo", HomeDemo);
    app.component("HomeGallery", HomeGallery);
  },
} satisfies Theme;
