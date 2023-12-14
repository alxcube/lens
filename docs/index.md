---
# https://vitepress.dev/reference/default-theme-home-page
layout: home

hero:
  name: "L E N S"
  text: "Pure JavaScript library for image distortions"
  tagline: with ImageMagick algorithms
  image:
    src: ./assets/img/lens-logo.png
    alt: VitePress
  actions:
    - theme: brand
      text: Get Started
      link: /guide/what-is-lens
    - theme: alt
      text: API
      link: /api-examples
    - theme: alt
      text: Playground
      link: https://alxcube.github.io/lens-playground

features:
  - title: Cross environment
    details: Lens works in browsers and in Node.js
  - title: Feature B
    details: Lorem ipsum dolor sit amet, consectetur adipiscing elit
  - title: Feature C
    details: Lorem ipsum dolor sit amet, consectetur adipiscing elit
---

<style>
:root {
  --vp-home-hero-name-color: transparent;
  --vp-home-hero-name-background: -webkit-linear-gradient(325deg, rgba(20,100,167,1) 0%, rgba(149,122,10,1) 49%, rgba(108,23,171,1) 100%);
}
</style>
