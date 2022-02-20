<template>
  <VListGroup
      :sub-group="subGroup"
  >
    <template #activator>
      <VListItemTitle>
        {{ title }}
      </VListItemTitle>
    </template>

    <template v-for="({title, to, href, target, children}) in items">
      <NavMenuGroup
          v-if="children && children.length"
          :key="title"
          :title="title"
          :items="children"
          sub-group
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
  </VListGroup>
</template>

<script>
import NavMenuItem from "@/components/NavMenu/NavMenuItem";

export default {
  name: "NavMenuGroup",

  components: {
    NavMenuItem,
  },

  props: {
    title: String,

    items: {
      type: Array,
      default: () => []
    },

    subGroup: Boolean
  }
}
</script>