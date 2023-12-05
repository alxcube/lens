<script setup lang="ts">
import { ref, onMounted } from "vue";
import { distort, VirtualPixelMethod } from "../../src";
const canvasRef = ref<HTMLCanvasElement>();
const resultRef = ref<HTMLCanvasElement>();
onMounted(async () => {
  const canvas = canvasRef.value;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#ffff00";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#000";
  for (let i = 0; i < 3; i++) {
    ctx.fillRect(i * (canvas.width / 3), 5, canvas.width / 6, 75);
  }

  ctx.fillRect(0, 85, canvas.width, canvas.height);

  const { image } = await distort(canvas, "Arc", [360, 90], {
    imageVirtualPixelMethod: VirtualPixelMethod.HORIZONTAL_TILE_EDGE,
  });

  const resultCanvas = resultRef.value;
  resultCanvas.width = image.width;
  resultCanvas.height = image.height;
  resultCanvas.getContext("2d").drawImage(await image.getResource(), 0, 0);
});
</script>

<template>
  <div>
    <canvas ref="canvasRef" width="300" height="100" />
    <canvas ref="resultRef" />
  </div>
</template>
