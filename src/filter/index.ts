import Filter from "./Filter";
import type FilterInterface from "./FilterInterface";

export {Filter, FilterInterface};

export * as FilterFunctionFactories from './filterFunctionFactories';

export {
    createFilterByPresetName,
    createFilterUsingPreset,
    hasPreset as hasFilterPreset,
    registerPreset as registerFilterPreset,
    unregisterPreset as unregisterFilterPreset,
} from './filterPresets';
export {FilterFunctionName} from "./FilterFunctionName";

export * from './FilterFunctionName';

export * from './filterFunctionsRegistry';