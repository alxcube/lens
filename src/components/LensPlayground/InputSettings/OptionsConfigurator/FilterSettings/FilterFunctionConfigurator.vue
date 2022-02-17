<template>
<div>
  <VSelect
      :label="label"
      :items="filterFunctionSelectOptions"
      v-model="filterFunctionModel"
      filled
      dense
      :disabled="disabled"
  />

  <VExpandTransition>
    <div v-if="isCubicBC">
      <VTextField
          label="b"
          v-model.number="filterFunctionArgsModel[0]"
          type="number"
          dense
          outlined
          :disabled="disabled"
      />

      <VTextField
          label="c"
          v-model.number="filterFunctionArgsModel[1]"
          type="number"
          dense
          outlined
          :disabled="disabled"
      />
    </div>
  </VExpandTransition>
</div>
</template>

<script>
import {WeightingFunctionName} from "@alxcube/lens";
import {arraysEqual} from "../../../../../utils";

const implementedFilterFunctions = [
    WeightingFunctionName.BOX,
    WeightingFunctionName.CUBIC_BC
];

export default {
  name: "FilterFunctionConfigurator",

  props: {
    label: String,
    filterFunction: String,
    filterFunctionArgs: {
      type: Array,
      default: () => []
    },
    disabled: Boolean
  },

  data() {
    return {
      filterFunctionModel: null,
      filterFunctionArgsModel: []
    };
  },

  computed: {
    filterFunctionSelectOptions() {
      return Object.entries(WeightingFunctionName)
          .filter(([,val]) => implementedFilterFunctions.includes(val))
          .map(([text, value]) => ({text, value}));
    },

    isCubicBC() {
      return this.filterFunctionModel === WeightingFunctionName.CUBIC_BC;
    }
  },

  watch: {
    filterFunction: {
      handler(val) {
        if (val !== this.filterFunctionModel) {
          this.filterFunctionModel = val;
        }
      },
      immediate: true
    },

    filterFunctionModel: {
      handler(val) {
        if (val !== this.filterFunction) {
          this.$emit('update:filter-function', val);

          if (val === WeightingFunctionName.CUBIC_BC && this.filterFunctionArgsModel.length !== 2) {
            this.filterFunctionArgsModel = [0, 0];
          } else {
            this.filterFunctionArgsModel = [];
          }
        }
      }
    },

    filterFunctionArgs: {
      handler(args) {
        if (!arraysEqual(args, this.filterFunctionArgsModel)) {
          this.filterFunctionArgsModel = args.slice();
        }
      },
      immediate: true
    },

    filterFunctionArgsModel: {
      handler(args) {
        if (!arraysEqual(args, this.filterFunctionArgs)) {
          this.$emit('update:filter-function-args', args.slice());
        }
      }
    }
  }
}
</script>