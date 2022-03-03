<template>
<ul>
  <li
      v-for="({title, to, children}) in tree"
      :key="title"
      :class="levelClass"
  >
    <RouterLink :to="to">{{ title }}</RouterLink>

    <TheList
        v-if="children && children.length"
        :tree="children"
        :level="level + 1"
    />
  </li>
</ul>
</template>

<script>
export default {
  name: "TheList",

  props: {
    tree: Array,
    level: {
      type: Number,
      default: 0
    }
  },

  computed: {
    levelClass() {
      return `level-${this.level}`;
    }
  }
}
</script>