<template>
<VContainer tag="article">
  <h1 class="mb-4">Drawing Radiation Sign</h1>

  <p>First draw 3 vertical rectangles and horizontal rectangle at the bottom:</p>

  <VueCodeHighlight language="JavaScript">
    <pre>
      const canvas = document.getElementById('canvas');
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffff00';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = '#000';
      for (let i = 0; i &lt; 3; i++) {
        ctx.fillRect(i * (canvas.width / 3), 5, canvas.width / 6, 75);
      }

      ctx.fillRect(0, 85, canvas.width, canvas.height);
    </pre>
  </VueCodeHighlight>

  <canvas ref="canvas" width="300" height="100"/>

  <p>Then distort image using Arc distortion:</p>

  <VueCodeHighlight language="JavaScript">
    <pre>
      import {distort, Distortion, VirtualPixelMethod} from "@alxcube/lens";

      distort(
          canvas,
          Distortion.ARC,
          [
              360, // 360 deg arc for full circle distortion
              90 // Rotate result by 90 deg
          ],
          {
            // Set virtual pixel method to 'HORIZONTAL_TILE_EDGE' for seamless circle and for filling empty space with
            // yellow.
            imageVirtualPixelMethod: VirtualPixelMethod.HORIZONTAL_TILE_EDGE
          }
      )
        .then(result => result.image.getImageElement())
        .then(img => document.body.appendChild(img));
    </pre>
  </VueCodeHighlight>

  <img v-if="resultImageSrc" :src="resultImageSrc" alt="">
</VContainer>
</template>

<script>
import {highlightsCode} from "@/views/examples/highlightsCode";
import {distort, Distortion, VirtualPixelMethod} from "@alxcube/lens";

export default {
  name: "DrawingRadiationSign",

  mixins: [
      highlightsCode,
  ],

  data() {
    return {
      resultImageSrc: null
    }
  },

  mounted() {
    this.drawBase();
    this.distortBase();
  },

  methods: {
    drawBase() {
      const canvas = this.$refs.canvas;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffff00';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = '#000';
      for (let i = 0; i < 3; i++) {
        ctx.fillRect(i * (canvas.width / 3), 5, canvas.width / 6, 75);
      }

      ctx.fillRect(0, 85, canvas.width, canvas.height);
    },

    distortBase() {
      return distort(
          this.$refs.canvas,
          Distortion.ARC,
          [
              360, // 360 deg arc for full circle distortion
              90 // Rotate result by 90 deg
          ],
          {
            // Set virtual pixel method to 'HORIZONTAL_TILE_EDGE' for seamless circle and for filling empty space with
            // yellow.
            imageVirtualPixelMethod: VirtualPixelMethod.HORIZONTAL_TILE_EDGE
          }
      ).then(result => result.image.getImageElement())
      .then(img => this.resultImageSrc = img.src);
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