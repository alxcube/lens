import Filter from "./Filter";
import type FilterInterface from "./FilterInterface";

export {Filter, FilterInterface};

export {
    box as boxFilter,
    cubicBC as cubicBCFilter,
} from './filterFunctionFactories';

export {
    createFilterByPresetName,
    createFilterUsingPreset,
    hasPreset as hasFilterPreset,
    registerPreset as registerFilterPreset,
    unregisterPreset as unregisterFilterPreset,
} from './filterPresets';