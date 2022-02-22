<template>
<VContainer tag="article">
  <h1 class="mb-4">Arc Text</h1>

  <p>Prepare source canvas with text:</p>

  <VueCodeHighlight language="JavaScript">
    <pre>
      const canvas = document.getElementById('canvas');
      const ctx = canvas.getContext('2d');
      ctx.font = '40px serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#fff';
      ctx.fillText('Lorem ipsum dolor sit amet', canvas.width / 2, canvas.height / 2);
    </pre>
  </VueCodeHighlight>

  <canvas id="canvas" ref="text" width="450" height="50"/>

  <p>Prepare source canvas with text, rotated by 180 deg:</p>

  <VueCodeHighlight language="JavaScript">
    <pre>
      const rotatedCanvas = document.getElementById('rotatedCanvas');
      const rotatedCtx = rotatedCanvas.getContext('2d');
      rotatedCtx.translate(rotatedCanvas.width / 2, rotatedCanvas.height / 2);
      rotatedCtx.rotate(Math.PI);
      rotatedCtx.translate(-rotatedCanvas.width / 2, -rotatedCanvas.height / 2);
      rotatedCtx.drawImage(canvas, 0, 0);
    </pre>
  </VueCodeHighlight>

  <canvas id="rotatedCanvas" ref="rotatedText" width="450" height="50"/>

  <p>Make simple function for demo:</p>

  <VueCodeHighlight language="JavaScript">
    <pre>
      import {distort, Distortion, VirtualPixelMethod} from "@alxcube/lens";

      function makeArc(image, angle, rotate = 0) {
        return distort(
            image,
            Distortion.ARC,
            [angle, rotate],
            {
              imageVirtualPixelMethod: angle === 360 ? VirtualPixelMethod.HORIZONTAL_TILE : VirtualPixelMethod.TRANSPARENT
            }
        )
          .then(result => result.image.getImageElement())
          .then(img => {
              const container = document.getElementById(rotate === 0 ? 'results' : 'rotated_results');
              container.appendChild(img);
          });
      }
    </pre>
  </VueCodeHighlight>

  <p>Apply different angle distortions:</p>

  <VueCodeHighlight language="JavaScript">
    <pre>
      [30, 90, 180, 360].map(angle => makeArc(canvas, angle, 0));
    </pre>
  </VueCodeHighlight>

  <div id="results">
    <div v-for="({src, angle}) in resultsSorted" :key="angle">
      <p>Arc angle: {{ angle }} &deg;</p>
      <img :src="src" alt="">
    </div>
  </div>

  <p>Apply different angle distortions on rotated text:</p>

  <VueCodeHighlight language="JavaScript">
    <pre>
      [30, 90, 180, 360].map(angle => makeArc(rotatedCanvas, angle, 180));
    </pre>
  </VueCodeHighlight>

  <div id="rotated_results">
    <div v-for="({src, angle}) in rotatedResultsSorted" :key="angle">
      <p>Arc angle: {{ angle }} &deg;</p>
      <img :src="src" alt="">
    </div>
  </div>
</VContainer>
</template>

<script>
import {highlightsCode} from "@/views/examples/highlightsCode";
import {distort, Distortion, VirtualPixelMethod} from "@alxcube/lens";

function makeArc(image, angle, rotate = 0) {
  return distort(
      image,
      Distortion.ARC,
      [angle, rotate],
      {
        imageVirtualPixelMethod: angle === 360 ? VirtualPixelMethod.HORIZONTAL_TILE : VirtualPixelMethod.TRANSPARENT
      }
  )
}

export default {
  name: "ArcText",

  mixins: [
      highlightsCode,
  ],

  data() {
    return {
      results: [],
      rotatedResults: []
    }
  },

  computed: {
    resultsSorted() {
      return this.results.slice().sort((a, b) => a.angle - b.angle);
    },

    rotatedResultsSorted() {
      return this.rotatedResults.slice().sort((a, b) => a.angle - b.angle);
    }
  },

  mounted() {
    this.prepareText();
    this.prepareRotatedText();
    this.makeArcTexts();
  },

  methods: {
    prepareText() {
      const canvas = this.$refs.text;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#00000001';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.font = '40px serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#fff';
      ctx.fillText('Lorem ipsum dolor sit amet', canvas.width / 2, canvas.height / 2);
    },

    prepareRotatedText() {
      const rotatedCanvas = this.$refs.rotatedText;
      const rotatedCtx = rotatedCanvas.getContext('2d');
      rotatedCtx.translate(rotatedCanvas.width / 2, rotatedCanvas.height / 2);
      rotatedCtx.rotate(Math.PI);
      rotatedCtx.translate(-rotatedCanvas.width / 2, -rotatedCanvas.height / 2);
      rotatedCtx.drawImage(this.$refs.text, 0, 0);
    },

    makeArcTexts() {
      const angles = [30, 90, 180, 360];

      angles.map(angle => {
        makeArc(this.$refs.text, angle, 0)
          .then(result => result.image.getImageElement())
          .then(img => this.results.push({src: img.src, angle}));
      });

      angles.map(angle => {
        makeArc(this.$refs.rotatedText, angle, 180)
            .then(result => result.image.getImageElement())
            .then(img => this.rotatedResults.push({src: img.src, angle}));
      });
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