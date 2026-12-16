import { AverageInterpolator } from "./AverageInterpolator";
import { BackgroundInterpolator } from "./BackgroundInterpolator";
import { BilinearInterpolator } from "./BilinearInterpolator";
import { BlendInterpolator } from "./BlendInterpolator";
import { CatromInterpolator } from "./CatromInterpolator";
import type { ColorInterpolator } from "./ColorInterpolator";
import type { ColorInterpolatorFactory } from "./ColorInterpolatorFactory";
import { IntegerInterpolator } from "./IntegerInterpolator";
import { InterpolationMethod } from "./InterpolationMethod";
import { MeshInterpolator } from "./MeshInterpolator";
import { NearestInterpolator } from "./NearestInterpolator";
import { SplineInterpolator } from "./SplineInterpolator";

/**
 * Base implementation of ColorInterpolatorFactory interface.
 */
export class BaseColorInterpolatorFactory implements ColorInterpolatorFactory {
  /**
   * @inheritDoc
   */
  create(method: InterpolationMethod): ColorInterpolator {
    switch (method) {
      case InterpolationMethod.AVERAGE:
        return new AverageInterpolator(2);
      case InterpolationMethod.AVERAGE_9:
        return new AverageInterpolator(3);
      case InterpolationMethod.AVERAGE_16:
        return new AverageInterpolator(4);
      case InterpolationMethod.BACKGROUND:
        return new BackgroundInterpolator();
      case InterpolationMethod.BILINEAR:
        return new BilinearInterpolator();
      case InterpolationMethod.BLEND:
        return new BlendInterpolator();
      case InterpolationMethod.CATROM:
        return new CatromInterpolator();
      case InterpolationMethod.INTEGER:
        return new IntegerInterpolator();
      case InterpolationMethod.MESH:
        return new MeshInterpolator();
      case InterpolationMethod.NEAREST:
        return new NearestInterpolator();
      case InterpolationMethod.SPLINE:
        return new SplineInterpolator();
    }

    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    throw new TypeError(`Unknown interpolation method: ${method}`);
  }
}
