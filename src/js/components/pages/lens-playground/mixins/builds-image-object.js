import lens from '@alxcube/lens';
const {interpolation, vpx, image} = lens;

export default {
  data() {
    return {
      imageOptions: {
        interpolationMethod: interpolation.AVERAGE,
        virtualPixelMethod: vpx.TRANSPARENT,
        backgroundColor: [0, 0, 0, 0],
        initialViewportOffset: {
          x: 0,
          y: 0
        }
      }
    };
  },

  methods: {
    buildImageObject(img) {
      const imageObj = new image.DomImage(img);
      imageObj.interpolationMethod = this.imageOptions.interpolationMethod;
      imageObj.virtualPixelMethod = this.imageOptions.virtualPixelMethod;
      imageObj.backgroundColor = this.imageOptions.backgroundColor;
      const {x, y} = this.imageOptions.initialViewportOffset;
      imageObj.viewport.offset(x, y);
      return imageObj;
    }
  }
};