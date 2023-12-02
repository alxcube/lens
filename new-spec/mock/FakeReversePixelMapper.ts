import { Viewport } from "../../new-src";
import type {
  BestFitReversePixelMapper,
  EwaReversePixelMapper,
  ForwardPixelMapper,
  Point,
  PartialDerivatives,
} from "../../new-src";

export class FakeReversePixelMapper
  implements
    EwaReversePixelMapper,
    BestFitReversePixelMapper,
    ForwardPixelMapper
{
  readonly isConstantPartialDerivatives = true;

  forwardMap(x: number, y: number): Point {
    return [x, y];
  }

  getBestFitViewport(viewport: Viewport): Viewport {
    const bestFit = viewport.clone();
    bestFit.fixBounds();
    return bestFit;
  }

  getPartialDerivatives(): PartialDerivatives {
    return [1, 0, 0, 1];
  }

  getValidity(): 1 {
    return 1;
  }

  reverseMap(x: number, y: number): Point {
    return [x, y];
  }
}
