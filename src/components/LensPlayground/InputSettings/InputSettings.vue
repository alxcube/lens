<template>
<div>
  <h3 class="mb-3">Image Settings</h3>

  <ImageSettings
      :disabled="disabled"
  />

  <VDivider/>

  <h3 class="mt-4 mb-3">Distortion Settings</h3>

  <DistortionSettings
      :disabled="disabled"
  />

  <VDivider/>

  <h3 class="mt-4 mb-3">Distortion Options</h3>

  <OptionsConfigurator/>
</div>
</template>

<script>
import {FilterName, InterpolationMethod, VirtualPixelMethod} from "@alxcube/lens";
import DistortionSettings from "./DistortionSettings/DistortionSettings";
import ImageSettings from "./ImageSettings";
import OptionsConfigurator from "./OptionsConfigurator/OptionsConfigurator";

export default {
  name: "InputSettings",

  components: {
    DistortionSettings,
    ImageSettings,
    OptionsConfigurator,
  },

  props: {
    sourceImage: Image,

    distortion: String,

    distortionArgs: {
      type: Array,
      default: () => [],
    },

    distortionOptions: {
      type: Object,
      default: () => ({
        viewport: null,
        reasmpler: 'ewa',
        filter: FilterName.ROBIDOUX,
        matteColor: [0, 0, 0, 0],
        outputScaling: 1,
        imageViewportOffset: null,
        imageBackgroundColor: [0, 0, 0, 0],
        imageVirtualPixelMethod: VirtualPixelMethod.TRANSPARENT,
        imageInterpolationMethod: InterpolationMethod.AVERAGE,
      })
    },

    disabled: Boolean,
  }
}
</script>