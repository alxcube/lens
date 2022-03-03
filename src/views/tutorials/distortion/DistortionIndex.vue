<script>
import ArticlesList from "@/components/ArticlesList/ArticlesList";

export default {
  name: "DistortionIndex",

  extends: ArticlesList,

  computed: {
    title() {
      return 'Distortion';
    },

    articlesTree() {
      return [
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
      ];
    }
  }
}
</script>