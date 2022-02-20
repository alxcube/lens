<template>
  <VContainer tag="article">
    <h1 class="mb-4">One Point Affine Distortion</h1>

    <p>This is the source image we will distort:</p>

    <img :src="sourceImageSrc"/>

    <p class="mt-2">Apply single control point affine distortion: move origin from (0, 0) to (100, 100):</p>

    <VueCodeHighlight
        language="JavaScript"
    >
      <pre>
        import {distort, Distortion, preloadHtmlImage} from '@alxcube/lens';

        const url = 'test-table.jpg';

        preloadHtmlImage(url)
          .then(img => {
              const distortion = Distortion.AFFINE;
              const args = [0, 0, 100, 100]; // Translate 100px by both X and Y
              return distort(img, distortion, args);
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
    />

    <p class="mt-2">
      You can see that image 'moved', but part of it disappeared. That's because distorted image viewport is the same
      as in source image. Let's do the same operation, but with bestFit option:
    </p>

    <VueCodeHighlight
        language="JavaScript"
    >
      <pre>
        preloadHtmlImage(url)
          .then(img => {
              const distortion = Distortion.AFFINE;
              const args = [0, 0, 100, 100]; // Translate 100px by both X and Y
              const options = {
                  viewport: 'bestFit' // Use distortion 'best-fit' viewport.
              };
              return distort(img, distortion, args, options);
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
    />

    <p class="mt-2">
      Looks like nothing changed in source image. But that's wrong. First, image became smoother because of resampling.
      And second, what is more important: it's virtual viewport changed, so you can compose it with other image using
      virtual viewport data to put it in correct position.
    </p>
  </VContainer>
</template>

<script>
import {distort, Distortion, preloadHtmlImage} from "@alxcube/lens";
import testTableImg from '../../../img/examples/affine/test-table.jpg';
import {highlightsCode} from "@/views/examples/highlightsCode";

export default {
  name: "OnePointAffine",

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
        .then(img => distort(img, Distortion.AFFINE, [0, 0, 100, 100]))
        .then(result => result.image.getImageElement())
        .then(img => this.resultImageSrc = img.src);
    },

    distortSecond() {
      return preloadHtmlImage(testTableImg)
          .then(img => distort(img, Distortion.AFFINE, [0, 0, 100, 100], {viewport: 'bestFit'}))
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