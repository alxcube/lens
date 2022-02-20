import {ReversePixelMapper} from "./ReversePixelMapper";
import {Viewport} from "../image/Viewport";

/**
 * Interface for reverse pixel coords mapping with support of calculation best-fit viewport for result image.
 *
 * @category Reverse Pixel Mapper
 */
export interface ReversePixelMapperWithBestFit extends ReversePixelMapper {
    /**
     * Shows if distortion forces best fit for its performing.
     * This property is optional.
     */
    readonly forceBestFit?: boolean;
    
    /**
     * Returns calculated best-fit viewport for given source image viewport.
     *
     * @param viewport Source image viewport.
     * @returns Best-fit viewport for distortion result.
     */
    getBestFitViewport(viewport: Viewport): Viewport;
}