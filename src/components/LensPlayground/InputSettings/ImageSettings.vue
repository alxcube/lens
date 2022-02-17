<template>
  <div>
    <FileSelectionArea class="mb-3" @input="onImageFileSelected" :disabled="disabled">
      <template v-slot:default="{click}">
        <VBtn :disabled="disabled" @click="click">Change Image</VBtn>
      </template>
    </FileSelectionArea>

    <VSelect
        v-model="interpolationMethodModel"
        :items="interpolationMethods"
        label="Interpolation Method"
        dense
        filled
        :disabled="disabled"
    />

    <VSelect
        v-model="virtualPixelMethodModel"
        :items="virtualPixelMethods"
        label="Virtual Pixel Method"
        dense
        filled
        :disabled="disabled"
    />

    <ColorInput
        label="Background Color"
        v-model="backgroundColorModel"
        :disabled="disabled"
    />

    <h5>Initial Viewport Offset</h5>

    <VRow dense>
      <VCol cols="6">
        <VTextField
            type="number"
            v-model.number="viewportOffsetXModel"
            label="x"
            dense
            outlined
            :disabled="disabled"
            :error-messages="getValidationErrors('imageViewportOffset.0')"
        />
      </VCol>

      <VCol cols="6">
        <VTextField
            type="number"
            v-model.number="viewportOffsetYModel"
            label="y"
            dense
            outlined
            :disabled="disabled"
            :error-messages="getValidationErrors('imageViewportOffset.1')"
        />
      </VCol>
    </VRow>
  </div>
</template>

<script>
import ColorInput from "../../ColorInput";
import FileSelectionArea from "../FileSelectionArea";
import {VirtualPixelMethod, InterpolationMethod} from '@alxcube/lens';
import {LOAD_IMAGE_FILE} from "../../../store/modules/playground";
import {mapActions, mapGetters} from "vuex";
import setsDistortionOptionsMixin from "./setsDistortionOptionsMixin";
import clearsValidationErrors from "./clearsValidationErrors";

const implementedVirtualPixelMethods = [
    VirtualPixelMethod.TRANSPARENT,
    VirtualPixelMethod.GRAY,
    VirtualPixelMethod.TILE,
    VirtualPixelMethod.EDGE,
    VirtualPixelMethod.HORIZONTAL_TILE,
    VirtualPixelMethod.HORIZONTAL_TILE_EDGE,
    VirtualPixelMethod.VERTICAL_TILE,
    VirtualPixelMethod.HORIZONTAL_TILE_EDGE,
    VirtualPixelMethod.RANDOM,
    VirtualPixelMethod.MIRROR,
    VirtualPixelMethod.BACKGROUND,
    VirtualPixelMethod.BLACK,
    VirtualPixelMethod.WHITE,
];

const implementedInterpolationMethods = [
    InterpolationMethod.AVERAGE,
    InterpolationMethod.AVERAGE_9,
    InterpolationMethod.AVERAGE_16,
    InterpolationMethod.INTEGER,
    InterpolationMethod.BACKGROUND,
];

function getOptionsFromEnum(obj, implemented = []) {
  return Object.entries(obj)
    .filter(entry => isNaN(parseInt(entry[0])) && implemented.includes(entry[1]))
    .map(([text, value]) => ({text, value}));
}

export default {
  name: 'ImageSettings',

  mixins: [
      setsDistortionOptionsMixin,
      clearsValidationErrors,
  ],

  components: {
    ColorInput,
    FileSelectionArea
  },

  props: {
    disabled: Boolean
  },

  computed: {
    ...mapGetters('playground', [
        'getValidationErrors'
    ]),

    virtualPixelMethodModel: {
      get() {
        return this.distortionOptions.imageVirtualPixelMethod;
      },

      set(imageVirtualPixelMethod) {
        this.setDistortionOptions({imageVirtualPixelMethod});
      }
    },

    interpolationMethodModel: {
      get() {
        return this.distortionOptions.imageInterpolationMethod;
      },

      set(imageInterpolationMethod) {
        this.setDistortionOptions({imageInterpolationMethod});
      }
    },

    backgroundColorModel: {
      get() {
        return this.distortionOptions.imageBackgroundColor;
      },

      set(imageBackgroundColor) {
        this.setDistortionOptions({imageBackgroundColor});
      }
    },

    viewportOffsetXModel: {
      get() {
        const offset = this.distortionOptions.imageViewportOffset;
        return offset && offset[0] || 0;
      },

      set(x) {
        this.clearValidationErrors('imageViewportOffset.0');
        const y = this.viewportOffsetYModel;
        this.setDistortionOptions({imageViewportOffset: [x, y]});
      }
    },

    viewportOffsetYModel: {
      get() {
        const offset = this.distortionOptions.imageViewportOffset;
        return offset && offset[1] || 0;
      },

      set(y) {
        this.clearValidationErrors('imageViewportOffset.1');
        const x = this.viewportOffsetXModel;
        this.setDistortionOptions({imageViewportOffset: [x, y]});
      }
    },

    interpolationMethods() {
      return getOptionsFromEnum(InterpolationMethod, implementedInterpolationMethods);
    },

    virtualPixelMethods() {
      return getOptionsFromEnum(VirtualPixelMethod, implementedVirtualPixelMethods);
    }
  },

  methods: {
    ...mapActions('playground', {
      loadImageFile: LOAD_IMAGE_FILE,
    }),

    onImageFileSelected(files) {
      if (files && files.length) {
        return this.loadImageFile(files[0]);
      }
    }
  }
}
</script>