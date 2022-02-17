<template>
  <div>
    <h4>Output Viewport Settings</h4>

    <VRadioGroup
        label="Output Viewport"
        v-model="selectedViewport"
    >
      <VRadio
          label="Source Image Viewport"
          value="source"
          :disabled="disabled || sourceViewportDisabled"
      />

      <VRadio
          label="Best Fit"
          value="bestfit"
          :disabled="disabled"
      />

      <VRadio
          label="Custom"
          value="custom"
          :disabled="disabled"
      />
    </VRadioGroup>

    <VExpandTransition>
      <VRow dense v-if="selectedViewport === 'custom'">
        <VCol cols="3">
          <VTextField
              v-model.number="localViewport.x1"
              label="x1"
              dense
              outlined
              type="number"
              :disabled="disabled"
          />
        </VCol>

        <VCol cols="3">
          <VTextField
              v-model.number="localViewport.y1"
              label="y1"
              dense
              outlined
              type="number"
              :disabled="disabled"
          />
        </VCol>

        <VCol cols="3">
          <VTextField
              v-model.number="localViewport.x2"
              label="x2"
              dense
              outlined
              type="number"
              :disabled="disabled"
          />
        </VCol>

        <VCol cols="3">
          <VTextField
              v-model.number="localViewport.y2"
              label="y2"
              dense
              outlined
              type="number"
              :disabled="disabled"
          />
        </VCol>
      </VRow>
    </VExpandTransition>
  </div>
</template>

<script>
import setsDistortionOptionsMixin from "../setsDistortionOptionsMixin";
import {mapState} from "vuex";
import {Distortion} from "@alxcube/lens";

function isViewportsEqual(vp1, vp2) {
  return ['x1', 'y1', 'x2', 'y2'].reduce((equal, key) => equal && vp1[key] === vp2[key], true);
}

function copyViewport(vp) {
  const {x1, y1, x2, y2} = vp;
  return {x1, y1, x2, y2};
}

export default {
  name: 'ViewportSettings',

  mixins: [
      setsDistortionOptionsMixin,
  ],

  props: {
    disabled: Boolean
  },

  data() {
    return {
      localViewport: {
        x1: 0,
        y1: 0,
        x2: 0,
        y2: 0
      }
    };
  },

  computed: {
    ...mapState('playground', [
        'distortion'
    ]),

    sourceViewportDisabled() {
      return this.distortion === Distortion.ARC;
    },

    viewport() {
      return this.distortionOptions.viewport;
    },

    selectedViewport: {
      get() {
        if (typeof this.viewport === 'object') {
          if (this.viewport === null) {
            return 'source';
          } else {
            return 'custom';
          }
        } else if (this.viewport === true || this.viewport === 'bestFit') {
          return 'bestfit';
        } else {
          return 'source';
        }
      },

      set(value) {
        switch (value) {
          case 'source':
            this.setDistortionOptions({viewport: undefined});
            break;

          case 'bestfit':
            this.setDistortionOptions({viewport: true});
            break;

          case 'custom':
            this.setCustomViewport();
            break;
        }
      },
    }
  },

  watch: {
    viewport: {
      handler(viewport) {
        if (
            typeof viewport === 'object' && viewport !== null
            && !isViewportsEqual(viewport, this.localViewport)
        ) {
          this.localViewport = copyViewport(viewport);
        }
      },
      immediate: true
    },

    localViewport: {
      handler(viewport) {
        if (
            this.selectedViewport === 'custom'
            && (
                typeof this.viewport !== 'object'
                || this.viewport === null
                || !isViewportsEqual(viewport, this.viewport)
            )
        ) {
          this.setCustomViewport();
        }
      },
      deep: true
    },

    sourceViewportDisabled: {
      handler(disabled) {
        if (disabled && this.selectedViewport === 'source') {
          this.selectedViewport = 'bestfit';
        }
      }
    }
  },

  methods: {
    setCustomViewport() {
      const viewport = copyViewport(this.localViewport);
      this.setDistortionOptions({viewport});
    }
  }
}
</script>