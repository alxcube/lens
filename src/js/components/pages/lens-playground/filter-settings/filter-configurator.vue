<template>
    <div>
        <h5 class="mb-2">Custom Filter Settings</h5>

        <FilterFunctionConfigurator
                v-model="filterFunction"
                label="Filter Function"
                @input="emitInput"
        />

        <FilterFunctionConfigurator
                v-model="windowFunction"
                label="Window Function"
                @input="emitInput"
        />

        <VRow dense>
            <VCol cols="6">
                <VTextField
                        v-model.number="support"
                        type="number"
                        label="Support"
                        dense
                        outlined
                />
            </VCol>

            <VCol cols="6">
                <VTextField
                        v-model.number="scale"
                        type="number"
                        label="Scale"
                        dense
                        outlined
                        @change="emitInput"
                />
            </VCol>

            <VCol cols="6">
                <VTextField
                        v-model.number="blur"
                        type="number"
                        label="Blur"
                        :min="0.1"
                        dense
                        outlined
                        @change="emitInput"
                />
            </VCol>

            <VCol cols="6">
                <VTextField
                        v-model.number="windowSupport"
                        type="number"
                        label="Window Support"
                        dense
                        outlined
                        @change="emitInput"
                />
            </VCol>
        </VRow>
    </div>
</template>

<script>
  import FilterFunctionConfigurator from './filter-function-configurator';

  import lens from '@alxcube/lens';

  const {filter, filterPresets} = lens;

  export default {
    name: 'FilterConfigurator',

    components: {
      FilterFunctionConfigurator
    },

    props: {
      value: {
        type: filter.Filter,
        default() {
          return null;
        }
      }
    },

    data() {
      return {
        filterFunction: null,
        windowFunction: null,
        support: null,
        scale: null,
        blur: null,
        windowSupport: null
      };
    },

    created() {
      if (this.value) {
        this.fillDataFromFilter(this.value);
      } else {
        this.fillDataFromPreset(filterPresets.ROBIDOUX);
      }
    },

    methods: {
      fillDataFromFilter(filterObj) {
        this.filterFunction = filterObj.filterFunction;
        this.windowFunction = filterObj.windowFunction;
        this.support = filterObj.support;
        this.scale = filterObj.scale;
        this.blur = filterObj.blur;
        this.windowSupport = filterObj.windowSupport;
      },

      fillDataFromPreset(preset) {
        this.fillDataFromFilter(preset());
      },

      createFilter() {
        return new filter.Filter(
          this.filterFunction,
          this.windowFunction,
          this.support,
          this.scale,
          this.blur,
          this.windowSupport
        );
      },

      emitInput() {
        this.$emit('input', this.createFilter());
      }
    },

    watch: {
      value(newValue) {
        if (newValue) {
          this.fillDataFromFilter(newValue);
        }
      }
    }
  }
</script>

<style scoped>

</style>