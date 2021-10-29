/**
 * Reverse pixel mapping.
 *
 * @memberOf lens.distorter
 * @see {@link https://www.imagemagick.org/Usage/distorts/#mapping Reverse pixel mapping details at ImageMagick docs}
 * @tutorial 02.02.reverse-pixel-mapping
 */
class ReversePixelMapping {

  /**
   *
   * @param {ImageInterface} image Image to be distorted.
   * @param {DistortionInterface} distortion Distortion to be performed.
   * @param {ResamplerInterface} resampler Color resampler.
   */
  constructor(image, distortion, resampler) {
    /**
     * Image being distorted.
     * @type {ImageInterface}
     */
    this.image = image;

    /**
     * Distortion.
     * @type {DistortionInterface}
     */
    this.mapper = distortion;

    /**
     * Resampler.
     * @type {ResamplerInterface}
     */
    this.resampler = resampler;

    /**
     * If set to true, try to calculate best fit viewport.
     * @type {boolean}
     */
    this.bestFit = false;

    /**
     * Override output viewport.
     * @type {lens.Viewport|null}
     */
    this.viewport = null;

    /**
     * Output image scaling.
     * @type {number}
     */
    this.outputScaling = 1;

    /**
     * Set timeout after given time in ms to prevent freezing
     * @type {number}
     */
    this.asyncTimeout = 0;
  }

  /**
   * Distorts image.
   *
   * @returns {Promise<ImageInterface>|ImageInterface} New instance of ImageInterface with distorted image or Promise
   * that resolves distorted ImageInterface instance.
   */
  distort() {
    this.resampler.setImage(this.image);
    this.resampler.setMapper(this.mapper);

    const viewport = this.prepareViewport();
    const x1 = Math.floor(viewport.x1);
    const y1 = Math.floor(viewport.y1);
    const x2 = Math.floor(viewport.x2);
    const y2 = Math.floor(viewport.y2);
    this.resampler.scaling = 1 / this.outputScaling;

    return this.image.getBlank(viewport)
      .then(canvas => this.performDistortion(canvas, x1, y1, x2, y2));
  }

  /**
   * @protected
   * @param {ImageInterface} canvas
   * @param {number} x1
   * @param {number} y1
   * @param {number} x2
   * @param {number} y2
   * @returns {Promise<ImageInterface>}
   */
  performDistortion(canvas, x1, y1, x2, y2) {
    return new Promise(resolve => {
      if (this.asyncTimeout > 0) {
        const process = (canvas, fromX, y, toX, toY, resolve, timeoutAfter, startX = fromX) => {
          const startTime = Date.now();
          while (y <= toY) {
            let x = startX;
            while (x <= toX) {
              canvas.setPixelColor(x, y, this.resampler.getResampledColor(x + 0.5, y + 0.5));
              x++;

              if (Date.now() - startTime >= timeoutAfter) {
                return setTimeout(() => process(canvas, fromX, y, toX, toY, resolve, timeoutAfter, x), 0);
              }
            }
            y++;
            startX = fromX;
          }

          resolve(canvas);
        };

        process(canvas, x1, y1, x2, y2, resolve, 50);
      } else {
        for (let y = y1; y <= y2; y++) {
          for (let x = x1; x <= x2; x++) {
            canvas.setPixelColor(x, y, this.resampler.getResampledColor(x + 0.5, y + 0.5));
          }
        }

        resolve(canvas);
      }
    });
  }

  /**
   * @protected
   * @returns {lens.Viewport}
   */
  prepareViewport() {
    let viewport;

    if (this.viewport) {
      viewport = this.viewport.clone();
    } else if (this.bestFit && this.mapper.hasBestFitViewport) {
      viewport = this.mapper.getBestFitViewport(this.image.viewport);
    } else {
      viewport = this.image.viewport.clone();
    }

    viewport.scale(this.outputScaling);

    return viewport;
  }
}

export default ReversePixelMapping;