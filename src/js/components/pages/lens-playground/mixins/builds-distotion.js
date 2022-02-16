import lens from '@alxcube/lens';
const {distorts} = lens;

export default {
  data() {
    return {
      distortion: {
        name: 'AFFINE',
        args: [0, 0, 0, 0]
      }
    };
  },

  methods: {
    buildDistortion(image) {
      return distorts[this.distortion.name](
        this.distortion.args,
        image
      );
    },

    setControlPoint(x, y, offset) {
      this.distortion.args.splice(offset, 2, x, y);
    }
  },

  watch: {
    'distortion.name': function (newName) {
      switch (newName) {
        case 'AFFINE':
          this.distortion.args = [0, 0, 0, 0];
          break;

        case 'AFFINE_PROJECTION':
          this.distortion.args = [1, 0, 0, 1, 0, 0];
          break;

        case 'PERSPECTIVE':
          this.distortion.args = new Array(16).fill(0);
          break;

        case 'PERSPECTIVE_PROJECTION':
          this.distortion.args = [1, 0, 0, 0, 1, 0, 0, 0];
          break;

        case 'ARC':
          this.distortion.args = [90, 0];
          break;
      }
    }
  }
};