<template>
    <div>
        <VSelect
                v-model="presetName"
                :items="presetNames"
                label="Filter Preset"
                dense
                filled
                @change="emitInputPreset($event)"
        />

        <VExpandTransition>
            <FilterConfigurator
                    v-if="presetName === 'CUSTOM'"
                    v-model="filterObject"
                    @input="emitInputFilter"
            />
        </VExpandTransition>
    </div>
</template>

<script>
  import FilterConfigurator from './filter-configurator';

  import lens from '@alxcube/lens';
  const {filter, filterPresets} = lens;

  export default {
    name: 'FilterSettings',

    components: {
      FilterConfigurator
    },

    data() {
      return {
        filterObject: typeof this.value === 'function' ? this.value() : this.value,
        presetName: this.getPresetName(this.value)
      }
    },

    props: {
      value: {
        type: [Function, filter.Filter],
        default: filterPresets.ROBIDOUX
      }
    },

    computed: {
      presetNames() {
        let names = Object.keys(filterPresets);
        names.push('CUSTOM');
        return names;
      }
    },

    methods: {
      getPresetName(filterResolver) {
        if (typeof filterResolver !== 'function') {
          return 'CUSTOM';
        }

        for (let key in filterPresets) {
          if (filterPresets[key] === filterResolver) {
            return key;
          }
        }
      },

      emitInputPreset(presetName) {
        this.$emit('input', filterPresets[presetName]);
      },

      emitInputFilter() {
        this.$emit('input', this.filterObject);
      }
    },

    watch: {
      value(newVal) {
        const presetName = this.getPresetName(newVal);

        if (presetName === 'CUSTOM') {
          this.filterObject = newVal;
        }

        this.presetName = presetName;

      }
    }
  }
</script>