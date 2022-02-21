<template>
<VContainer tag="article">
  <h1 class="mb-4">Drawing 3D Box</h1>

  <p>
    Let's make 3d box from these source images: <br><br>
    <img :src="boxSideImageSrc" alt="" id="side">
    <img :src="boxFrontImageSrc" alt="" id="front">
  </p>

  <VueCodeHighlight language="JavaScript">
    <pre>
      import {preloadHtmlImage, distort, Distortion, canvasToImg} from "@alxcube/lens";

      Promise.all([
          preloadHtmlImage('merlot-side.png'),
          preloadHtmlImage('merlot-front.png')
      ]).then(([imgSide, imgFront]) => {
        // Prepare canvas for result
        const canvas = document.createElement('canvas');
        canvas.width = 336;
        canvas.height = 350;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Map side image corners to their new locations at result canvas
        const sideControlPoints = [
            0, 0, 46, 57,
            imgSide.width - 1, 0, 119, 12,
            imgSide.width - 1, imgSide.height - 1, 119, 338,
            0, imgSide.height - 1, 46, 311
        ];

        const frontControlPoints = [
            0, 0, 119, 12,
            imgFront.width - 1, 0, 287, 67,
            imgFront.width - 1, imgFront.height - 1, 287, 301,
            0, imgFront.height - 1, 119, 338
        ];

        // Apply distortions to images
        const promises = [[imgSide, sideControlPoints], [imgFront, frontControlPoints]].map(([img, args]) => {
          return distort(img, Distortion.PERSPECTIVE, args, {viewport: 'bestFit'})
            .then(result => {
              // Distorted image viewport have correct data for positioning image on result canvas
              const viewport = result.image.getViewport();

              // Get image resource promise, which resolves canvas
              return result.image.getResource()
                .then(resource => {
                  ctx.drawImage(resource, viewport.x1, viewport.y1);
                });
            });
        });

        // After images are distorted and drawn on canvas, display result
        Promise.all(promises).then(() => canvasToImg(canvas))
          .then(img => document.body.appendChild(img));
      })
    </pre>
  </VueCodeHighlight>

  <img v-if="resultImageSrc" :src="resultImageSrc" alt="">
</VContainer>
</template>

<script>
import {preloadHtmlImage, distort, Distortion, canvasToImg} from "@alxcube/lens";
import {highlightsCode} from "@/views/examples/highlightsCode";
import boxSide from '../../../img/examples/perspective/merlot-side.png';
import boxFront from '../../../img/examples/perspective/merlot-front.png';

export default {
  name: "Drawing3dBox",

  mixins: [
      highlightsCode,
  ],

  data() {
    return {
      boxSideImageSrc: boxSide,
      boxFrontImageSrc: boxFront,
      resultImageSrc: null
    }
  },

  mounted() {
    this.draw3DBox();
  },

  methods: {
    draw3DBox() {
      return Promise.all([
          preloadHtmlImage(boxSide),
          preloadHtmlImage(boxFront)
      ]).then(([imgSide, imgFront]) => {
        // Prepare canvas for result
        const canvas = document.createElement('canvas');
        canvas.width = 336;
        canvas.height = 350;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Map side image corners to their new locations at result canvas
        const sideControlPoints = [
            0, 0, 46, 57,
            imgSide.width - 1, 0, 119, 12,
            imgSide.width - 1, imgSide.height - 1, 119, 338,
            0, imgSide.height - 1, 46, 311
        ];

        const frontControlPoints = [
            0, 0, 119, 12,
            imgFront.width - 1, 0, 287, 67,
            imgFront.width - 1, imgFront.height - 1, 287, 301,
            0, imgFront.height - 1, 119, 338
        ];

        // Apply distortions to images
        const promises = [[imgSide, sideControlPoints], [imgFront, frontControlPoints]].map(([img, args]) => {
          return distort(img, Distortion.PERSPECTIVE, args, {viewport: 'bestFit'})
            .then(result => {
              // Distorted image viewport have correct data for positioning image on result canvas
              const viewport = result.image.getViewport();

              // Get image resource promise, which resolves canvas
              return result.image.getResource()
                .then(resource => {
                  ctx.drawImage(resource, viewport.x1, viewport.y1);
                });
            });
        });

        // After images are distorted and drawn on canvas, display result
        Promise.all(promises).then(() => canvasToImg(canvas))
          .then(img => this.resultImageSrc = img.src);
      })
    }
  }
}
</script>

<style scoped>
img {
  max-width: 100%;
}

::v-deep code {
  background-color: transparent!important;
}
</style>