import * as distorter from "./distorter";
import * as resampler from "./resampler";
import filterPresets from './filter-presets';

let defaultOptions = {
  bestFit: false,
  filter: filterPresets.ROBIDOUX,
  resample: true,
  outputScaling: 1,
  asyncTimeout: 50,
};

/**
 * @function
 * @name distort
 * @memberOf lens
 * @variation 2
 *
 * @param {ImageInterface} image
 * @param {DistortionInterface} distortion
 * @param {DistortionOptions} options
 *
 * @returns {ImageInterface|Promise<ImageInterface>}
 */

/**
 * Performs distortion of image
 *
 * @memberOf lens
 * @param {ImageInterface} image
 * @param {lens.distorts|lens~distortionResolver} distortion
 * @param {array} args
 * @param {DistortionOptions} [options]
 *
 * @returns {ImageInterface|Promise<ImageInterface>}
 */
function distort(image, distortion, args, options = {}) {
  try {
    if (typeof distortion === 'function') {
      distortion  = distortion(args, image);
    } else {
      options     = args || {};
    }

    options = makeOptions(options);

    if (distortion.forceBestFit) {
      options.bestFit = true;
    }

    return makeDistorter(
      image,
      distortion,
      makeResampler(image, distortion, options),
      options
    )
      .distort()
      .then(distorted => {
        return distorted.sync();
      })
      .then(supersampled => {
        if (options.supersample && options.supersample !== 1) {
          if (typeof supersampled.scale === 'function') {
            return supersampled.scale(1 / options.supersample);
          } else {
            console.warn(`Method 'scale()' not found in image object. No scaling performed.`);
          }
        }

        return supersampled;
      });
  } catch (e) {
    if (options && options.async) {
      return Promise.reject(e);
    }

    throw e;
  }
}

/**
 * Makes valid options for distortion
 *
 * @private
 * @param {DistortionOptions} options
 * @returns {DistortionOptions}
 */
function makeOptions(options) {
  options = Object.assign({}, defaultOptions, options);

  if (options.supersample) {
    options.outputScaling = options.supersample;
  }

  return options;
}

/**
 * Makes image distorter
 *
 * @private
 * @param {ImageInterface} image
 * @param {DistortionInterface} distortion
 * @param {ResamplerInterface} resampler
 * @param {DistortionOptions} options
 * @returns {ReversePixelMapping}
 */
function makeDistorter(image, distortion, resampler, options) {
  const dist = new distorter.ReversePixelMapping(image, distortion, resampler);
  dist.asyncTimeout = options.asyncTimeout;
  dist.bestFit = !!options.bestFit;

  if (options.viewport) {
    dist.viewport = options.viewport;
  }

  if (options.outputScaling) {
    dist.outputScaling = options.outputScaling;

    if (options.supersample) {
      dist.supersample = true;
    }
  }

  return dist;
}

/**
 * Makes resampler
 *
 * @private
 * @param {ImageInterface} image
 * @param {DistortionInterface} distortion
 * @param {DistortionOptions} options
 * @returns {ResamplerInterface}
 */
function makeResampler(image, distortion, options) {
  let rsm;

  if (options.resampler) {
    rsm = options.resampler;
  } else if (options.resample) {
    rsm = new resampler.EWA(makeFilter(options));
  } else {
    rsm = new resampler.Point();
  }

  if (options.matteColor) {
    rsm.matteColor = options.matteColor.slice();
  }

  return rsm;
}

/**
 * Makes filter
 *
 * @private
 * @param {DistortionOptions} options
 * @returns {FilterInterface}
 */
function makeFilter(options) {
  if (typeof options.filter === 'function') {
    return options.filter();
  }

  return options.filter;
}

export default distort;