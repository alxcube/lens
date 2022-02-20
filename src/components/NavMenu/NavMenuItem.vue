<template>
  <VListItem
      :to="to"
      :href="href"
      :target="target"
      link
      exact
  >
    <VListItemContent>
      <VListItemTitle>
        {{ title }}
      </VListItemTitle>
    </VListItemContent>
  </VListItem>
</template>

<script>
export default {
  name: "NavMenuItem",

  props: {
    title: String,
    to: [String, Object],
    href: String,
    target: String
  }
}
</script>