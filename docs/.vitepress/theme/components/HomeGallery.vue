<script setup lang="ts">
/**
 * Grid of distortion result thumbnails, each linking to its guide page.
 */
import { withBase } from "vitepress";

defineProps<{
  items: { title: string; text: string; image: string; link: string }[];
}>();
</script>

<template>
  <div class="lens-gallery">
    <a
      v-for="item in items"
      :key="item.title"
      class="tile"
      :href="withBase(item.link)"
    >
      <span class="thumb">
        <img
          :src="withBase(item.image)"
          :alt="`${item.title} distortion result`"
          loading="lazy"
          decoding="async"
        />
      </span>
      <span class="title">{{ item.title }}</span>
      <span class="text">{{ item.text }}</span>
    </a>
  </div>
</template>

<style scoped>
.lens-gallery {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
}

@media (max-width: 560px) {
  .lens-gallery {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }
}

.tile {
  display: flex;
  flex-direction: column;
  padding: 12px;
  border: 1px solid var(--vp-c-bg-soft);
  border-radius: 12px;
  color: inherit;
  background: var(--vp-c-bg-soft);
  text-decoration: none;
  transition:
    border-color 0.25s,
    transform 0.25s;
}

.tile:hover {
  border-color: var(--vp-c-brand-1);
  transform: translateY(-2px);
}

.thumb {
  position: relative;
  aspect-ratio: 4 / 3;
  margin-bottom: 12px;
  border-radius: 8px;
  background: var(--vp-c-bg);
}

.thumb img {
  position: absolute;
  inset: 6%;
  width: 88%;
  height: 88%;
  object-fit: contain;
}

.title {
  font-size: 16px;
  font-weight: 600;
  line-height: 24px;
  color: var(--vp-c-text-1);
}

.text {
  margin-top: 4px;
  font-size: 14px;
  line-height: 20px;
  color: var(--vp-c-text-2);
}

@media (max-width: 560px) {
  .tile {
    padding: 8px;
  }

  .text {
    font-size: 13px;
    line-height: 18px;
  }
}
</style>
