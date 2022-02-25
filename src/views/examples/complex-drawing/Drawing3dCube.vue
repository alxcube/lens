<template>
<VContainer tag="article">
  <h1 class="mb-4">Drawing 3D Cube</h1>

  <p>
    Let's make 3d cube from these images and place text over it.
  </p>

  <VRow dense>
    <VCol
        v-for="({src, author}) in sourceImages"
        :key="src"
        class="d-flex justify-center flex-wrap text-center"
    >
      <VImg class="flex-grow-1" :src="src" max-width="200"/>
      <p class="flex-grow-1">
        by
        <a :href="author.url" target="_blank">
          {{ author.name }}
        </a>
        from
        <a href="https://pixabay.com/?utm_source=link-attribution&amp;utm_medium=referral&amp;utm_campaign=image&amp;utm_content=4741740" target="_blank">
          Pixabay
        </a>
      </p>
    </VCol>
  </VRow>

  <VueCodeHighlight language="JavaScript">
    <pre>
      import {distort, Distortion, degreesToRadians, preloadHtmlImage, makeCanvas, canvasToImg} from "@alxcube/lens";

      /**
       * Draws correctly positioned distortion result on canvas.
       *
       * @param {DistortionResult} distortionResult
       * @param {HTMLCanvasElement|OffscreenCanvas} canvas
       * @param {[number, number]} [offset=[0, 0]] Viewport origin offset on destination image
       * @return {Promise&lt;void&gt;}
       */
      function drawDistorted(distortionResult, canvas, offset = [0, 0]) {
        const vp = distortionResult.image.getViewport();
        return distortionResult.image.getResource()
            .then(resourceCanvas =>
                canvas.getContext('2d').drawImage(resourceCanvas, vp.x1 + offset[0], vp.y1 + offset[1])
            );
      }

      /**
       * Draws single cube side.
       *
       * @param {string} url Source square image url
       * @param {HTMLCanvasElement|OffscreenCanvas} canvas Target canvas to draw on
       * @param {[number, number]} topLeft Images top left corner destination coords
       * @param {[number, number]} topRight Images top right corner destination coords
       * @param {[number, number]} bottomRight Images bottom right corner destination coords
       * @param {[number, number]} bottomLeft Images bottom left corner destination coords
       * @return {Promise&lt;void&gt;}
       */
      function drawCubeSide(url, canvas, topLeft, topRight, bottomRight, bottomLeft) {
        return preloadHtmlImage(url)
            .then(img => {
              const controlPoints = [
                0, 0, ...topLeft,
                img.width - 1, 0, ...topRight,
                img.width - 1, img.height - 1, ...bottomRight,
                0, img.height - 1, ...bottomLeft
              ];

              return distort(img, Distortion.AFFINE, controlPoints, {viewport: true})
                  .then(result => drawDistorted(result, canvas));
            });
      }

      // Output square image side size
      const outputSize = 210;
      // Cube edge size
      const edgeSize = (outputSize - 10) / 2;
      // Cube center coords
      const center = [outputSize / 2, outputSize / 2];

      // Cube apexes destination coords.
      const north = [center[0], center[1] - edgeSize];
      const northWest = [
          Math.cos(degreesToRadians(30)) * (-edgeSize) + center[0],
          Math.sin(degreesToRadians(30)) * (-edgeSize) + center[1]
      ];
      const northEast = [
          Math.cos(degreesToRadians(30)) * edgeSize + center[0],
          northWest[1]
      ];
      const southWest = [northWest[0], northWest[1] + edgeSize];
      const southEast = [northEast[0], southWest[1]];
      const south = [center[0], center[1] + edgeSize];

      // Result image canvas
      const canvas = makeCanvas(outputSize, outputSize);

      // Map images to destination apexes coordinates
      const argsMap = [
          ['butterfly.jpg', [north, northEast, center, northWest]],
          ['web.jpg', [northWest, center, south, southWest]],
          ['boat.jpg', [northEast, southEast, south, center]]
      ]

      // Distort images and draw on result canvas
      const sidesPromises = argsMap.map(([url, apexes]) => drawCubeSide(url, canvas, ...apexes));

      // After all sides are drawn, draw text circle over cube
      Promise.all(sidesPromises)
        .then(() => preloadHtmlImage('white-text.png'))
        .then(img => {
          return distort(
              img,
              Distortion.ARC,
              [
                  360, // Arc angle — full circle
                  0, // Rotation angle - 0 deg
                  edgeSize * 0.8, // Outer radius of text circle,
                  edgeSize * 0.4 // // Inner radius of text circle
              ]
          )
        })
        .then(result => drawDistorted(result, canvas, center))
        .then(() => canvasToImg(canvas))
        .then(resultImg => document.body.appendChild(resultImg));
    </pre>
  </VueCodeHighlight>

  <img v-if="resultImageSrc" :src="resultImageSrc" alt="">
</VContainer>
</template>

<script>
import {distort, Distortion, degreesToRadians, preloadHtmlImage, makeCanvas, canvasToImg} from "@alxcube/lens";
import {highlightsCode} from "@/views/examples/highlightsCode";
import butterflyImg from '../../../img/examples/butterfly.jpg';
import boatImg from '../../../img/examples/boat.jpg';
import webImg from '../../../img/examples/web.jpg';
import textImg from '../../../img/examples/white-text.png';

export default {
  name: "Drawing3dCube",

  mixins: [
      highlightsCode,
  ],

  data() {
    return {
      resultImageSrc: null
    }
  },

  computed: {
    sourceImages() {
      return [
        {
          src: butterflyImg,
          author: {
            url: 'https://pixabay.com/users/DreamyArt-512893/?utm_source=link-attribution&amp;utm_medium=referral&amp;utm_campaign=image&amp;utm_content=4741740',
            name: 'DreamyArt'
          }
        },
        {
          src: webImg,
          author: {
            url: 'https://pixabay.com/users/ka_re-14461006/?utm_source=link-attribution&amp;utm_medium=referral&amp;utm_campaign=image&amp;utm_content=4804526',
            name: 'Kai Reschke'
          }
        },
        {
          src: boatImg,
          author: {
            url: 'https://pixabay.com/users/enriquelopezgarre-3764790/?utm_source=link-attribution&amp;utm_medium=referral&amp;utm_campaign=image&amp;utm_content=4777340',
            name: 'enriquelopezgarre'
          }
        }
      ];
    }
  },

  mounted() {
    this.buildCube();
  },

  methods: {
    buildCube() {
      /**
       * Draws correctly positioned distortion result on canvas.
       *
       * @param {DistortionResult} distortionResult
       * @param {HTMLCanvasElement|OffscreenCanvas} canvas
       * @param {[number, number]} [offset=[0, 0]] Viewport origin offset on destination image
       * @return {Promise<void>}
       */
      function drawDistorted(distortionResult, canvas, offset = [0, 0]) {
        const vp = distortionResult.image.getViewport();
        return distortionResult.image.getResource()
            .then(resourceCanvas =>
                canvas.getContext('2d').drawImage(resourceCanvas, vp.x1 + offset[0], vp.y1 + offset[1])
            );
      }

      /**
       * Draws single cube side.
       *
       * @param {string} url Source square image url
       * @param {HTMLCanvasElement|OffscreenCanvas} canvas Target canvas to draw on
       * @param {[number, number]} topLeft Images top left corner destination coords
       * @param {[number, number]} topRight Images top right corner destination coords
       * @param {[number, number]} bottomRight Images bottom right corner destination coords
       * @param {[number, number]} bottomLeft Images bottom left corner destination coords
       * @return {Promise<void>}
       */
      function drawCubeSide(url, canvas, topLeft, topRight, bottomRight, bottomLeft) {
        return preloadHtmlImage(url)
            .then(img => {
              const controlPoints = [
                0, 0, ...topLeft,
                img.width - 1, 0, ...topRight,
                img.width - 1, img.height - 1, ...bottomRight,
                0, img.height - 1, ...bottomLeft
              ];

              return distort(img, Distortion.AFFINE, controlPoints, {viewport: true})
                  .then(result => drawDistorted(result, canvas));
            });
      }

      // Output square image side size
      const outputSize = 210;
      // Cube edge size
      const edgeSize = (outputSize - 10) / 2;
      // Cube center coords
      const center = [outputSize / 2, outputSize / 2];

      // Cube apexes destination coords.
      const north = [center[0], center[1] - edgeSize];
      const northWest = [
          Math.cos(degreesToRadians(30)) * (-edgeSize) + center[0],
          Math.sin(degreesToRadians(30)) * (-edgeSize) + center[1]
      ];
      const northEast = [
          Math.cos(degreesToRadians(30)) * edgeSize + center[0],
          northWest[1]
      ];
      const southWest = [northWest[0], northWest[1] + edgeSize];
      const southEast = [northEast[0], southWest[1]];
      const south = [center[0], center[1] + edgeSize];

      // Result image canvas
      const canvas = makeCanvas(outputSize, outputSize);

      // Map images to destination apexes coordinates
      const argsMap = [
          [butterflyImg, [north, northEast, center, northWest]],
          [webImg, [northWest, center, south, southWest]],
          [boatImg, [northEast, southEast, south, center]]
      ]

      // Distort images and draw on result canvas
      const sidesPromises = argsMap.map(([url, apexes]) => drawCubeSide(url, canvas, ...apexes));

      // After all sides are drawn, draw text circle over cube
      Promise.all(sidesPromises)
        .then(() => preloadHtmlImage(textImg))
        .then(img => {
          return distort(
              img,
              Distortion.ARC,
              [
                  360, // Arc angle — full circle
                  0, // Rotation angle - 0 deg
                  edgeSize * 0.8, // Outer radius of text circle,
                  edgeSize * 0.4 // // Inner radius of text circle
              ]
          )
        })
        .then(result => drawDistorted(result, canvas, center))
        .then(() => canvasToImg(canvas))
        .then(resultImg => this.resultImageSrc = resultImg.src);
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