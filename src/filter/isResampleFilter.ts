import {ResampleFilter} from "./ResampleFilter";

/**
 * Type guard for {@link ResampleFilter}
 *
 * @param obj
 */
export function isResampleFilter(obj: any): obj is ResampleFilter {
    return typeof obj === 'object' && obj !== null &&
        'getWorkingSupport' in obj && typeof obj.getWorkingSupport === 'function' &&
        'getWeight' in obj && typeof obj.getWeight === 'function';
}