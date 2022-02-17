<template>
  <div>
    <h5 class="mb-2">Custom Filter Settings</h5>

    <FilterFunctionConfigurator
        label="Filter Function"
        :filter-function.sync="filterPreset.filterFunctionFactory"
        :filter-function-args.sync="filterPreset.filterFunctionFactoryArgs"
        :disabled="disabled"
    />

    <FilterFunctionConfigurator
        label="Window Function"
        :filter-function.sync="filterPreset.windowFunctionFactory"
        :filter-function-args.sync="filterPreset.windowFunctionFactoryArgs"
        :disabled="disabled"
    />

    <VRow dense>
      <VCol cols="6">
        <VTextField
            v-model.number="filterPreset.support"
            type="number"
            label="Support"
            dense
            outlined
            :disabled="disabled"
        />
      </VCol>

      <VCol cols="6">
        <VTextField
            v-model.number="filterPreset.scale"
            type="number"
            label="Scale"
            dense
            outlined
            :disabled="disabled"
        />
      </VCol>
    </VRow>
  </div>
</template>

<script>
import {WeightingFunctionName} from "@alxcube/lens";
import {cloneDeep, isEqual} from "lodash";
import FilterFunctionConfigurator from "./FilterFunctionConfigurator";

export default {
  name: "FilterConfigurator",

  components: {
    FilterFunctionConfigurator,
  },

  props: {
    value: {
      type: Object,
      default: () => ({
        filterFunctionFactory: WeightingFunctionName.CUBIC_BC,
        filterFunctionFactoryArgs: [0.37821575509399867, 0.31089212245300067],
        windowFunctionFactory: WeightingFunctionName.BOX,
        windowFunctionFactoryArgs: [],
        support: 2,
        scale: 1.1685777620836932
      })
    },

    disabled: Boolean,
  },

  data() {
    return {
      filterPreset: null,
    }
  },

  watch: {
    value: {
      handler(val) {
        if (!isEqual(val, this.filterPreset)) {
          this.filterPreset = cloneDeep(val);
        }
      },
      immediate: true
    },

    filterPreset: {
      handler(val) {
        if (!isEqual(val, this.value)) {
          this.$emit('input', cloneDeep(val));
        }
      }
    }
  }
}
</script>