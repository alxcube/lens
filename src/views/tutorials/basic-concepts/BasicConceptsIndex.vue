<script>
import ArticlesList from "@/components/ArticlesList/ArticlesList";

export default {
  name: "BasicConceptsIndex",

  extends: ArticlesList,

  computed: {
    title() {
      return 'Basic Concepts';
    },

    articlesTree() {
      return [
        {
          title: 'ImageAdapter Interface',
          to: {name: 'tutorials.basic-concepts.image-adapter'}
        },
        {
          title: 'Reverse Pixel Mapping',
          to: {name: 'tutorials.basic-concepts.reverse-pixel-mapping'}
        },
        {
          title: 'Pixel Color Lookup',
          to: {name: 'tutorials.basic-concepts.pixel-color-lookup'}
        },
        {
          title: 'EWA Resampling And Filters',
          to: {name: 'tutorials.basic-concepts.ewa-resampling-and-filters'}
        },
        {
          title: 'Virtual Pixels And Matte',
          to: {name: 'tutorials.basic-concepts.virtual-pixels-and-matte'}
        },
        {
          title: 'Virtual Viewport',
          to: {name: 'tutorials.basic-concepts.virtual-viewport'}
        }
      ];
    }
  }
}
</script>