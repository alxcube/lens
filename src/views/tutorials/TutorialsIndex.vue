<script>
import ArticlesList from "@/components/ArticlesList/ArticlesList";

export default {
  name: "TutorialsIndex",

  extends: ArticlesList,

  computed: {
    title() {
      return 'Tutorials';
    },

    articlesTree() {
      return [
        {
          title: 'Basic Usage',
          to: {name: 'tutorials.basic-usage'}
        },
        {
          title: 'Basic Concepts',
          to: {name: 'tutorials.basic-concepts.index'},
          children: [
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
          ]
        },
        {
          title: 'Distortion',
          to: {name: 'tutorials.distortion.index'},
          children: [
            {
              title: 'Affine',
              to: {name: 'tutorials.distortion.affine'}
            },
            {
              title: 'Perspective',
              to: {name: 'tutorials.distortion.perspective'}
            },
            {
              title: 'Arc',
              to: {name: 'tutorials.distortion.arc'}
            }
          ]
        }
      ];
    }
  }
}
</script>