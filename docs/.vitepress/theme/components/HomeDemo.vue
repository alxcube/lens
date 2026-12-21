<script setup lang="ts">
/**
 * Live Lens demo on the home page. Lens is imported dynamically on mount, so
 * it never runs during SSR and stays out of the other pages' bundles.
 *
 * While a slider is dragged, the result is rendered with the point resampler
 * (fast preview); on release, with EWA, the default.
 */
import {
  computed,
  onBeforeUnmount,
  onMounted,
  reactive,
  ref,
  watch,
} from "vue";
import { withBase } from "vitepress";

type Lens = typeof import("@alxcube/lens");
type Size = { w: number; h: number };

interface Slider {
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
}

interface Preset {
  name: string;
  distortion: string;
  bestFit?: boolean;
  sliders: Slider[];
  args(v: number[], s: Size): number[];
}

function polynomialWave(a: number, t: number, w: number, h: number) {
  const args = [3];
  for (let j = 0; j < 4; j++) {
    for (let i = 0; i < 4; i++) {
      const u = (i * w) / 3;
      const v = (j * h) / 3;
      args.push(
        u,
        v,
        u + t * w * (0.5 - u / w) * (1 - v / h),
        v + a * h * Math.sin((2 * Math.PI * u) / w)
      );
    }
  }
  return args;
}

const presets: Preset[] = [
  {
    name: "Arc",
    distortion: "Arc",
    bestFit: true,
    sliders: [
      { label: "Arc angle", min: 10, max: 360, step: 1, value: 150 },
      { label: "Rotation", min: -180, max: 180, step: 1, value: 0 },
    ],
    args: ([a, r]) => [a, r],
  },
  {
    name: "Perspective",
    distortion: "Perspective",
    sliders: [
      { label: "Tilt", min: 0, max: 0.45, step: 0.01, value: 0.25 },
      { label: "Turn", min: -0.4, max: 0.4, step: 0.01, value: 0.15 },
    ],
    args: ([t, s], { w, h }) => {
      const dx = (t * w) / 2;
      const l = (Math.max(0, -s) * h) / 2;
      const r = (Math.max(0, s) * h) / 2;
      return [0, 0, dx, l, w, 0, w - dx, r, 0, h, 0, h - l, w, h, w, h - r];
    },
  },
  {
    name: "SRT",
    distortion: "ScaleRotateTranslate",
    sliders: [
      { label: "Scale", min: 0.2, max: 2, step: 0.01, value: 0.6 },
      { label: "Angle", min: -180, max: 180, step: 1, value: 30 },
    ],
    args: ([scale, angle]) => [scale, angle],
  },
  {
    name: "Bilinear",
    distortion: "BilinearForward",
    sliders: [
      { label: "Twist", min: 0, max: 0.3, step: 0.01, value: 0.15 },
      { label: "Corner", min: -0.25, max: 0.15, step: 0.01, value: -0.1 },
    ],
    args: ([t, c], { w, h }) => [
      0,
      0,
      t * w,
      0,
      w,
      0,
      w,
      t * h,
      0,
      h,
      0,
      h - t * h,
      w,
      h,
      w - t * w + c * w,
      h + c * h,
    ],
  },
  {
    name: "Polynomial",
    distortion: "Polynomial",
    sliders: [
      { label: "Wave", min: -0.15, max: 0.15, step: 0.005, value: 0.1 },
      { label: "Taper", min: -0.3, max: 0.3, step: 0.01, value: 0.15 },
    ],
    // Cubic fit to a 4x4 grid of control points (16 points, so the fit is
    // well-conditioned): a sine wave down the image and a taper to the top.
    args: ([a, t], { w, h }) => polynomialWave(a, t, w, h),
  },
  {
    name: "Barrel",
    distortion: "Barrel",
    sliders: [
      { label: "A", min: -0.3, max: 0.5, step: 0.01, value: 0.2 },
      { label: "C", min: -0.3, max: 0.3, step: 0.01, value: 0 },
    ],
    args: ([a, c]) => [a, 0, c],
  },
  {
    name: "Polar",
    distortion: "Polar",
    bestFit: true,
    sliders: [
      { label: "Angle range", min: 30, max: 360, step: 1, value: 360 },
      { label: "Inner radius", min: 0, max: 0.8, step: 0.01, value: 0.2 },
    ],
    args: ([range, inner], { w, h }) => {
      const rMax = Math.min(w, h) / 2;
      return [rMax, inner * rMax, w / 2, h / 2, -range / 2, range / 2];
    },
  },
  {
    name: "Cylinder",
    distortion: "Cylinder2Plane",
    bestFit: true,
    sliders: [
      { label: "Field of view", min: 10, max: 150, step: 1, value: 110 },
    ],
    args: ([fov]) => [fov],
  },
  {
    name: "Shepards",
    distortion: "Shepards",
    sliders: [
      { label: "Drag X", min: -0.3, max: 0.3, step: 0.01, value: 0.15 },
      { label: "Drag Y", min: -0.3, max: 0.3, step: 0.01, value: -0.15 },
    ],
    args: ([dx, dy], { w, h }) => {
      const pin = (x: number, y: number) => [x, y, x, y];
      return [
        ...pin(0, 0),
        ...pin(w, 0),
        ...pin(0, h),
        ...pin(w, h),
        w / 2,
        h / 2,
        w / 2 + dx * w,
        h / 2 + dy * h,
      ];
    },
  },
];

const sources = [
  { name: "Test card", url: "/images/examples/affine/test-table.jpg" },
  { name: "Boat", url: "/images/examples/boat.jpg" },
  { name: "Butterfly", url: "/images/examples/butterfly.jpg" },
];

const virtualPixelMethods = [
  "TRANSPARENT",
  "EDGE",
  "MIRROR",
  "TILE",
  "BLACK",
] as const;
type VirtualPixelName = (typeof virtualPixelMethods)[number];

// Longest side of the source image used in the demo.
const SOURCE_SIZE = 360;

const presetIndex = ref(0);
const sourceIndex = ref(0);
const virtualPixel = ref<VirtualPixelName>("TRANSPARENT");
const values = reactive(presets.map((p) => p.sliders.map((s) => s.value)));
const status = ref("Loading…");
const error = ref("");
const busy = ref(false);
const output = ref<HTMLCanvasElement>();

const preset = computed(() => presets[presetIndex.value]);
const sourceSize = ref<Size>({ w: SOURCE_SIZE, h: SOURCE_SIZE });

let lens: Lens | undefined;
const sourceCache = new Map<number, HTMLCanvasElement>();
let controller: AbortController | undefined;
// A preview render is in flight; another one was asked for meanwhile.
let fastInFlight = false;
let pendingFast = false;
let unmounted = false;

function round(n: number): string {
  return String(Math.round(n * 100) / 100);
}

const currentArgs = computed(() =>
  preset.value.args(values[presetIndex.value], sourceSize.value)
);

const code = computed(() => {
  const options: string[] = [];
  if (preset.value.bestFit) options.push(`viewport: "bestFit"`);
  if (virtualPixel.value !== "TRANSPARENT") {
    options.push(
      `virtualPixelMethod: VirtualPixelMethod.${virtualPixel.value}`
    );
  }
  const args = currentArgs.value.map(round);
  const argList =
    args.length > 6
      ? `[${args.slice(0, 4).join(", ")}, …]`
      : `[${args.join(", ")}]`;
  const opts = options.length ? `, { ${options.join(", ")} }` : "";
  return `distort(image, "${preset.value.distortion}", ${argList}${opts})`;
});

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Can't load ${url}`));
    image.src = withBase(url);
  });
}

async function getSource(index: number): Promise<HTMLCanvasElement> {
  const cached = sourceCache.get(index);
  if (cached) return cached;
  const image = await loadImage(sources[index].url);
  const scale = SOURCE_SIZE / Math.max(image.width, image.height);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  sourceCache.set(index, canvas);
  return canvas;
}

async function render(fast: boolean): Promise<void> {
  if (!lens) return;
  controller?.abort();
  const own = new AbortController();
  controller = own;
  busy.value = true;
  fastInFlight = fast;
  try {
    const source = await getSource(sourceIndex.value);
    sourceSize.value = { w: source.width, h: source.height };
    if (own.signal.aborted) return;
    const p = preset.value;
    const { image, startTimestamp, endTimestamp } = await lens.distort(
      new lens.Canvas(source),
      p.distortion as "Arc",
      currentArgs.value,
      {
        viewport: p.bestFit ? "bestFit" : undefined,
        virtualPixelMethod: lens.VirtualPixelMethod[virtualPixel.value],
        preferredResampler: fast ? "point" : undefined,
        abortSignal: own.signal,
        asyncTimeout: 16,
      }
    );
    if (own.signal.aborted || unmounted) return;
    const canvas = output.value;
    if (!canvas) return;
    const result = image.getResource();
    canvas.width = result.width;
    canvas.height = result.height;
    canvas.getContext("2d")!.drawImage(result, 0, 0);
    const ms = Math.round(endTimestamp - startTimestamp);
    status.value = `${result.width}×${result.height} · ${
      fast ? "preview (point)" : "EWA"
    } · ${ms} ms`;
    error.value = "";
  } catch (e) {
    if (own.signal.aborted) return;
    error.value = e instanceof Error ? e.message : String(e);
  } finally {
    if (controller === own) {
      busy.value = false;
      fastInFlight = false;
      if (pendingFast) {
        pendingFast = false;
        void render(true);
      }
    }
  }
}

// Fast preview while dragging. Previews don't abort each other: a new one
// waits until the one in flight is shown.
function preview(): void {
  if (fastInFlight) {
    pendingFast = true;
    return;
  }
  void render(true);
}

function commit(): void {
  pendingFast = false;
  void render(false);
}

function reset(): void {
  values[presetIndex.value] = preset.value.sliders.map((s) => s.value);
  commit();
}

watch([presetIndex, sourceIndex, virtualPixel], commit);

onMounted(async () => {
  try {
    lens = await import("@alxcube/lens");
  } catch (e) {
    error.value = e instanceof Error ? e.message : String(e);
    return;
  }
  if (!unmounted) commit();
});

onBeforeUnmount(() => {
  unmounted = true;
  controller?.abort();
});
</script>

<template>
  <div class="lens-demo">
    <div class="stage" :class="{ busy }">
      <canvas ref="output" class="output" aria-label="Distortion result" />
      <p v-if="error" class="error">{{ error }}</p>
    </div>

    <div class="controls">
      <div class="group" role="radiogroup" aria-label="Distortion">
        <button
          v-for="(p, i) in presets"
          :key="p.name"
          type="button"
          class="chip"
          :class="{ active: i === presetIndex }"
          :aria-pressed="i === presetIndex"
          @click="presetIndex = i"
        >
          {{ p.name }}
        </button>
      </div>

      <div class="sliders">
        <label
          v-for="(s, j) in preset.sliders"
          :key="preset.name + s.label"
          class="slider"
        >
          <span class="slider-label">
            {{ s.label }}
            <output>{{ round(values[presetIndex][j]) }}</output>
          </span>
          <input
            v-model.number="values[presetIndex][j]"
            type="range"
            :min="s.min"
            :max="s.max"
            :step="s.step"
            @input="preview"
            @change="commit"
          />
        </label>
      </div>

      <div class="row">
        <label class="select">
          <span>Virtual pixels</span>
          <select v-model="virtualPixel">
            <option v-for="m in virtualPixelMethods" :key="m" :value="m">
              {{ m.charAt(0) + m.slice(1).toLowerCase() }}
            </option>
          </select>
        </label>
        <label class="select">
          <span>Image</span>
          <select v-model.number="sourceIndex">
            <option v-for="(s, i) in sources" :key="s.url" :value="i">
              {{ s.name }}
            </option>
          </select>
        </label>
        <button type="button" class="reset" @click="reset">Reset</button>
      </div>

      <code class="call">{{ code }}</code>
      <p class="status">{{ status }}</p>
    </div>
  </div>
</template>

<style scoped>
.lens-demo {
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
  gap: 24px;
  padding: 24px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 16px;
  background: var(--vp-c-bg-soft);
}

@media (max-width: 860px) {
  .lens-demo {
    grid-template-columns: minmax(0, 1fr);
    padding: 16px;
  }
}

.stage {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  aspect-ratio: 4 / 3;
  border-radius: 12px;
  overflow: hidden;
  /* Checkerboard behind transparent pixels. */
  background-color: var(--vp-c-bg);
  background-image:
    linear-gradient(45deg, var(--vp-c-default-soft) 25%, transparent 25%),
    linear-gradient(-45deg, var(--vp-c-default-soft) 25%, transparent 25%),
    linear-gradient(45deg, transparent 75%, var(--vp-c-default-soft) 75%),
    linear-gradient(-45deg, transparent 75%, var(--vp-c-default-soft) 75%);
  background-size: 20px 20px;
  background-position:
    0 0,
    0 10px,
    10px -10px,
    -10px 0;
}

.output {
  width: 100%;
  height: 100%;
  object-fit: contain;
  padding: 12px;
  transition: opacity 0.2s;
}

.stage.busy .output {
  opacity: 0.85;
}

.error {
  position: absolute;
  inset: auto 12px 12px;
  margin: 0;
  padding: 8px 12px;
  border-radius: 8px;
  font-size: 13px;
  color: var(--vp-c-danger-1);
  background: var(--vp-c-danger-soft);
}

.controls {
  display: flex;
  flex-direction: column;
  gap: 20px;
  min-width: 0;
}

.group {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.chip {
  padding: 4px 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 20px;
  font-size: 14px;
  font-weight: 500;
  color: var(--vp-c-text-1);
  background: var(--vp-c-bg);
  transition:
    border-color 0.2s,
    color 0.2s,
    background-color 0.2s;
}

.chip:hover {
  border-color: var(--vp-c-brand-1);
}

.chip.active {
  border-color: var(--vp-button-brand-border);
  color: var(--vp-button-brand-text);
  background: var(--vp-button-brand-bg);
}

.sliders {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.slider {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.slider-label {
  display: flex;
  justify-content: space-between;
  font-size: 14px;
  color: var(--vp-c-text-2);
}

.slider-label output {
  font-family: var(--vp-font-family-mono);
  color: var(--vp-c-text-1);
}

input[type="range"] {
  width: 100%;
  accent-color: var(--vp-c-brand-1);
}

.row {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 12px;
}

.select {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 13px;
  color: var(--vp-c-text-2);
}

.select select,
.reset {
  height: 32px;
  padding: 0 10px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  font-size: 14px;
  color: var(--vp-c-text-1);
  background: var(--vp-c-bg);
}

.reset:hover,
.select select:hover {
  border-color: var(--vp-c-brand-1);
}

.call {
  display: block;
  padding: 10px 12px;
  border-radius: 8px;
  font-family: var(--vp-font-family-mono);
  font-size: 13px;
  line-height: 1.5;
  overflow-wrap: anywhere;
  color: var(--vp-c-text-1);
  background: var(--vp-c-bg);
}

.status {
  margin: -12px 0 0;
  font-size: 12px;
  color: var(--vp-c-text-3);
}
</style>
