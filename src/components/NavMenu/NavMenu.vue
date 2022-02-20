<template>
<VList dense>
  <template
      v-for="({title, to, href, children, target}) in items"
  >
    <NavMenuGroup
        v-if="children && children.length"
        :key="title"
        :title="title"
        :items="children"
    />

    <NavMenuItem
        v-else
        :key="title"
        :title="title"
        :to="to"
        :href="href"
        :target="target"
    />
  </template>
</VList>
</template>

<script>
import NavMenuGroup from "@/components/NavMenu/NavMenuGroup";
import NavMenuItem from "@/components/NavMenu/NavMenuItem";

export default {
  name: "NavMenu",

  components: {
    NavMenuGroup,
    NavMenuItem,
  },

  props: {
    items: {
      type: Array,
      default: () => []
    }
  }
}
</script>