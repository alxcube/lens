---
# https://vitepress.dev/reference/default-theme-home-page
layout: home

hero:
  name: "L E N S"
  text: "JavaScript library for image distortions"
  tagline: with ImageMagick algorithms
  image:
    src: ./assets/img/lens-logo.png
    alt: LENS
  actions:
    - theme: brand
      text: Get Started
      link: /guide/what-is-lens
    - theme: alt
      text: API
      link: /api/
    - theme: alt
      text: Playground
      link: https://alxcube.github.io/lens-playground

features:
  - title: Distortions
    details: "Affine, Perspective, Arc, Polynomial"
  - title: ImageMagick features
    details: EWA resampling, Virtual Pixels, Resample Filters and more.
  - title: Cross-environment
    details: Works in browsers and Node.js
---

<style>
:root {
  --vp-home-hero-name-color: transparent;
  --vp-home-hero-name-background: -webkit-linear-gradient(325deg, rgba(20,100,167,1) 0%, rgba(149,122,10,1) 49%, rgba(108,23,171,1) 100%);
}
</style>
