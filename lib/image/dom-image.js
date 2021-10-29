import Canvas from './canvas';

function preloadImg(src, img = null) {
  img = img || new Image();

  return new Promise((resolve, reject) => {
    img.onload = () => {
      img.onload = null;
      img.onerror = null;
      resolve(img);
    };

    img.onerror = () => reject(new Error("Couldn't load image"));

    img.src = src;
  });
}

/**
 * Wrapper for {@link lens.image.Canvas} for direct distortion of DOM Image objects.
 * Distortion result will contain new DOM Image object in {@link lens.image.DomImage#image} property.
 *
 * @implements {ImageInterface}
 * @memberOf lens.image
 * @extends lens.image.Canvas
 */
class DomImage extends Canvas {
  /**
   *
   * @param {external:Image|HTMLImageElement} image DOM Image object
   */
  constructor(image) {
    const canvas = document.createElement('canvas');
    canvas.width = image.width;
    canvas.height = image.height;
    canvas.getContext('2d').drawImage(image, 0, 0);
    super(canvas);

    this.image = image;
  }

  /**
   * @inheritDoc
   */
  prepareBlank(width, height) {
    return Promise.resolve(
      new this.constructor(new Image(width, height))
    );
  }

  /**
   * @inheritDoc
   */
  sync() {
    return super.sync()
                .then(() => preloadImg(this.canvas.toDataURL(), this.image))
                .then(() => this);
  }

  /**
   * @inheritDoc
   */
  resize(width, height) {
    return this.sync().then(() => {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      canvas.getContext('2d').drawImage(this.image, 0, 0, this.width, this.height, 0, 0, width, height);
      const image = new Image(width, height);

      return preloadImg(canvas.toDataURL(), image)
        .then(img => new this.constructor(img));
    });
  }
}

export default DomImage;