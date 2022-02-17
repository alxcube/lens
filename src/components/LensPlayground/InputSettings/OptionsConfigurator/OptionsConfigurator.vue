<template>
  <div>
    <h4>Resampling Options</h4>

    <VCheckbox
        v-model="resamplerModel"
        label="EWA Resampling"
        dense
        :disabled="disabled"
    />

    <VExpandTransition>
      <FilterSettings
          v-if="resamplerModel"
          :disabled="disabled"
      />
    </VExpandTransition>

    <VTextField
        v-model.number="outputScalingModel"
        type="number"
        label="Supersampling Factor"
        dense
        outlined
        :disabled="disabled"
        :min="1"
        :error-messages="getValidationErrors('outputScaling')"
    />

    <ViewportSettings
        :disabled="disabled"
    />

    <h4 class="mb-2">Other Settings</h4>

    <ColorInput
        label="Matte Color"
        v-model="matteColorModel"
        :disabled="disabled"
    />
  </div>
</template>

<script>
import FilterSettings from "./FilterSettings/FilterSettings";
import ColorInput from "../../../ColorInput";
import ViewportSettings from "./ViewportSettings";
import setsDistortionOptionsMixin from "../setsDistortionOptionsMixin";
import {mapGetters} from "vuex";

export default {
  name: "OptionsConfigurator",

  mixins: [
      setsDistortionOptionsMixin,
  ],

  components: {
    FilterSettings,
    ColorInput,
    ViewportSettings,
  },

  props: {
    disabled: Boolean,
  },

  data() {
    return {};
  },

  computed: {
    ...mapGetters('playground', [
        'getValidationErrors',
    ]),

    resamplerModel: {
      get() {
        const resampler = this.distortionOptions.resampler;
        if (resampler === undefined) {
          return true;
        }
        return resampler;
      },

      set(resampler) {
        this.setDistortionOptions({resampler});
      }
    },

    outputScalingModel: {
      get() {
        return this.distortionOptions.outputScaling || 1;
      },

      set(outputScaling) {
        this.setDistortionOptions({outputScaling});
      }
    },

    matteColorModel: {
      get() {
        return this.distortionOptions.matteColor;
      },

      set(matteColor) {
        this.setDistortionOptions({matteColor});
      }
    }
  }
}
</script>