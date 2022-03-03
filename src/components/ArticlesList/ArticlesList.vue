<template>
<VContainer>
  <h1 v-if="title" class="mb-4">{{ title }}</h1>

  <TheList
      v-if="articlesTree.length"
      :tree="articlesTree"
  />
</VContainer>
</template>

<script>
import TheList from "@/components/ArticlesList/TheList";

export default {
  name: "ArticlesList",
  components: {
    TheList,
  },


  computed: {
    title() {
      return '';
    },

    articlesTree() {
      return [];
    }
  }
}
</script>