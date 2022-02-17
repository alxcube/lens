<template>
  <div>
    <VSelect
        v-model="filterName"
        :items="presetNames"
        label="Filter Preset"
        dense
        filled
        :disabled="disabled"
    />

    <VExpandTransition>
      <FilterConfigurator
          v-if="isCustom"
          v-model="filterPreset"
      />
    </VExpandTransition>

    <VRow dense>
      <VCol cols="6">
        <VTextField
            v-model.number="filterBlurModel"
            type="number"
            label="Blur"
            dense
            outlined
            :disabled="disabled"
        />
      </VCol>

      <VCol cols="6">
        <VTextField
            v-model.number="filterWindowSupportModel"
            type="number"
            label="Window Support"
            dense
            outlined
            :disabled="disabled"
        />
      </VCol>
    </VRow>
  </div>
</template>

<script>
import FilterConfigurator from "./FilterConfigurator";
import {FilterName} from "@alxcube/lens";
import {cloneDeep, isEqual} from "lodash";
import setsDistortionOptionsMixin from "../../setsDistortionOptionsMixin";

const implementedPresets = [
    FilterName.ROBIDOUX,
    FilterName.ROBIDOUX_SHARP,
    FilterName.BOX
];

export default {
  name: 'FilterSettings',

  mixins: [
      setsDistortionOptionsMixin,
  ],

  components: {
    FilterConfigurator,
  },

  props: {
    disabled: Boolean,
  },

  data() {
    return {
      filterName: FilterName.ROBIDOUX,
      filterPreset: undefined
    }
  },

  computed: {
    filterBlurModel: {
      get() {
        return this.distortionOptions.filterBlur || 1
      },

      set(filterBlur) {
        if (!filterBlur || filterBlur === 1) {
          filterBlur = undefined;
        }
        return this.setDistortionOptions({filterBlur});
      }
    },

    filterWindowSupportModel: {
      get() {
        return this.distortionOptions.filterWindowSupport || null;
      },

      set(filterWindowSupport) {
        if (!filterWindowSupport) {
          filterWindowSupport = null;
        }
        this.setDistortionOptions({filterWindowSupport});
      }
    },

    filterOptionValue() {
      if (this.filterName === 'custom') {
        return this.filterPreset;
      } else {
        return this.filterName;
      }
    },

    presetNames() {
      let names = Object.entries(FilterName)
          .filter(([,val]) => implementedPresets.includes(val))
          .map(([text, value]) => ({text, value}));
      names.push({text: 'CUSTOM', value: 'custom'});
      return names;
    },

    isCustom() {
      return this.filterName === 'custom';
    }
  },

  watch: {
    'distortionOptions.filter': {
      handler(filter) {
        if (filter) {
          if (typeof filter === "string") {
            if (this.filterName !== filter) {
              this.filterName = filter;
            }
          } else {
            this.filterName = 'custom';
            if (!isEqual(filter, this.filterPreset)) {
              this.filterPreset = cloneDeep(filter);
            }
          }
        } else {
          this.filterName = FilterName.ROBIDOUX
        }
      },
      immediate: true
    },

    filterOptionValue(filter) {
      if (!isEqual(filter, this.distortionOptions.filter)) {
        if (typeof filter === 'object') {
          filter = cloneDeep(filter);
        }
        this.setDistortionOptions({filter});
      }
    }
  }
}
</script>