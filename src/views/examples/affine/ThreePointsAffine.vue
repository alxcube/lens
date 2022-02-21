<template>
  <VContainer tag="article">
    <h1 class="mb-4">Three Points Affine Distortion</h1>

    <p>This is the source image we will distort:</p>

    <img :src="sourceImageSrc" alt=""/>

    <p class="mt-2">
      Apply affine distortion with 3 control points (apply scaling, rotation, translation and shearing):
    </p>

    <VueCodeHighlight
        language="JavaScript"
    >
      <pre>
        import {distort, Distortion, preloadHtmlImage} from '@alxcube/lens';

        const url = 'test-table.jpg';

        preloadHtmlImage(url)
          .then(img => {
              const args = [0, 0, 80, 50, 100, 0, 125, 80, 0, 100, 70, 100];
              const options = {
                imageBackgroundColor: [255, 255, 0, 255],
                imageVirtualPixelMethod: VirtualPixelMethod.BACKGROUND
              };
              return distort(img, Distortion.AFFINE, args, options);
          })
          .then(distortionResult => {
              // Return Promise&lt;HTMLImageElement&gt;
              return distortionResult.image.getImageElement();
          })
          .then(distortedImg => {
              // Do something with result
              document.body.appendChild(distortedImg);
          });
      </pre>
    </VueCodeHighlight>

    <img
        v-if="resultImageSrc"
        :src="resultImageSrc"
        alt=""
    />

    <p class="mt-2">I set virtual pixels to yellow color for better understanding output image size.</p>

    <p class="mt-2">And now apply the same transform, but with bestFit option:</p>

    <VueCodeHighlight
        language="JavaScript"
    >
      <pre>
        preloadHtmlImage(url)
          .then(img => {
              const args = [0, 0, 80, 50, 100, 0, 125, 80, 0, 100, 70, 100];
              const options = {
                imageBackgroundColor: [255, 255, 0, 255],
                imageVirtualPixelMethod: VirtualPixelMethod.BACKGROUND,
                viewport: true // true is same as string 'bestFit'
              };
              return distort(img, Distortion.AFFINE, args, options);
          })
          .then(distortionResult => {
              // Return Promise&lt;HTMLImageElement&gt;
              return distortionResult.image.getImageElement();
          })
          .then(distortedImg => {
              // Do something with result
              document.body.appendChild(distortedImg);
          });
      </pre>
    </VueCodeHighlight>

    <img
        v-if="resultImage2Src"
        :src="resultImage2Src"
        alt=""
    />
  </VContainer>
</template>

<script>
import {distort, Distortion, preloadHtmlImage, VirtualPixelMethod} from "@alxcube/lens";
import testTableImg from '../../../img/examples/affine/test-table.jpg';
import {highlightsCode} from "@/views/examples/highlightsCode";

export default {
  name: "TwoPointsAffine",

  mixins: [
    highlightsCode
  ],

  data() {
    return {
      sourceImageSrc: testTableImg,
      resultImageSrc: null,
      resultImage2Src: null,
    };
  },

  mounted() {
    this.distortFirst();
    this.distortSecond();
  },

  methods: {
    distortFirst() {
      return preloadHtmlImage(testTableImg)
          .then(img => {
            const args = [0, 0, 80, 50, 100, 0, 125, 80, 0, 100, 70, 100];
            const options = {
              imageBackgroundColor: [255, 255, 0, 255],
              imageVirtualPixelMethod: VirtualPixelMethod.BACKGROUND
            };
            return distort(img, Distortion.AFFINE, args, options);
          })
          .then(result => result.image.getImageElement())
          .then(img => this.resultImageSrc = img.src);
    },

    distortSecond() {
      return preloadHtmlImage(testTableImg)
          .then(img => {
            const args = [0, 0, 80, 50, 100, 0, 125, 80, 0, 100, 70, 100];
            const options = {
              imageBackgroundColor: [255, 255, 0, 255],
              imageVirtualPixelMethod: VirtualPixelMethod.BACKGROUND,
              viewport: 'bestFit'
            };
            return distort(img, Distortion.AFFINE, args, options);
          })
          .then(result => result.image.getImageElement())
          .then(img => this.resultImage2Src = img.src);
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