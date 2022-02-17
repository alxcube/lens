<template>
  <div>
    <VSelect
        :items="distortionOptions"
        v-model="distortionModel"
        label="Distortion"
        dense
        filled
        :disabled="disabled"
        :error-messages="getValidationErrors('distortion')"
    />

    <h4 v-if="distortionModel">Distortion Arguments</h4>

    <ul
        v-if="argsErrors"
        class="validation-errors"
    >
      <li
          v-for="(message, i) in argsErrors"
          class="red--text"
          :key="i"
      >
        {{ message }}
      </li>
    </ul>

    <h5 class="mt2">{{ distortionArgumentsName }}</h5>

    <ControlPoints
        v-if="isUsingControlPoints"
        v-model="distortionArgumentsModel"
        :min-control-points="minControlPoints"
        @pick-point="$emit('pick-point', $event)"
        @pick-point-cancel="$emit('pick-point-cancel')"
        @pick-source-apex="onPickSourceApex"
        :disabled="disabled"
    />

    <AffineMatrix
        v-else-if="isAffineProjection"
        v-model="distortionArgumentsModel"
        :disabled="disabled"
    />

    <PerspectiveMatrix
        v-else-if="isPerspectiveProjection"
        v-model="distortionArgumentsModel"
        :disabled="disabled"
    />

    <ArcArguments
        v-else-if="isArcDistortion"
        v-model="distortionArgumentsModel"
        :disabled="disabled"
    />
  </div>
</template>

<script>
import {arraysEqual} from "../../../../utils";
import ControlPoints from "./DistortionArguments/ControlPoints/ControlPoints";
import AffineMatrix from "./DistortionArguments/AffineMatrix";
import PerspectiveMatrix from "./DistortionArguments/PerspectiveMatrix";
import ArcArguments from "./DistortionArguments/ArcArguments";
import {Distortion} from "@alxcube/lens";
import {SET_DISTORTION, SET_DISTORTION_ARGUMENTS} from "../../../../store/modules/playground";
import {mapState, mapMutations, mapGetters} from 'vuex';
import clearsValidationErrors from "../clearsValidationErrors";

const implementedDistortions = [
    Distortion.AFFINE,
    Distortion.AFFINE_PROJECTION,
    Distortion.ARC,
    Distortion.PERSPECTIVE,
    Distortion.PERSPECTIVE_PROJECTION
];

export default {
  name: 'DistortionSettings',

  mixins: [
      clearsValidationErrors,
  ],

  components: {
    ControlPoints,
    AffineMatrix,
    PerspectiveMatrix,
    ArcArguments,
  },

  props: {
    // Offset of control points pair being selected in distortion arguments array
    activeOffset: {
      type: [Number, null],
      default: null
    },

    viewportOffset: {
      type: Object,
      default() {
        return {x: 0, y: 0}
      }
    },

    disabled: Boolean,
  },

  data() {
    return {
      distortionArgumentsModel: [],
    };
  },

  computed: {
    ...mapState('playground', {
      distortion: 'distortion',
      distortionArguments: 'distortionArguments'
    }),

    ...mapGetters('playground', [
        'getValidationErrors'
    ]),

    distortionModel: {
      get() {
        return this.distortion;
      },

      set(val) {
        this.clearValidationErrors('distortion');
        this.clearValidationErrors('args');
        this.clearValidationErrors('args.*');
        this.setDistortion(val);
      }
    },

    distortionOptions() {
      return Object.entries(Distortion)
          .filter(([,val]) => implementedDistortions.includes(val))
          .map(([text, value]) => ({text, value}));
    },

    isUsingControlPoints() {
      return this.distortion === Distortion.AFFINE || this.distortion === Distortion.PERSPECTIVE;
    },

    isAffineProjection() {
      return this.distortion === Distortion.AFFINE_PROJECTION;
    },

    isPerspectiveProjection() {
      return this.distortion === Distortion.PERSPECTIVE_PROJECTION;
    },

    isArcDistortion() {
      return this.distortion === Distortion.ARC;
    },

    minControlPoints() {
      switch (this.distortion) {
        case Distortion.AFFINE:
          return 1;
        case Distortion.PERSPECTIVE:
          return 4;
        default:
          return 0;
      }
    },

    distortionArgumentsName() {
      switch (this.distortion) {
        case Distortion.AFFINE:
        case Distortion.PERSPECTIVE:
          return 'Control Points';

        case Distortion.AFFINE_PROJECTION:
          return 'Affine Matrix';

        case Distortion.PERSPECTIVE_PROJECTION:
          return 'Perspective Matrix';

        case Distortion.ARC:
          return 'Arc Parameters';
      }
      return '';
    },

    argsErrors() {
      return this.getValidationErrors('args');
    }
  },

  watch: {
    distortionArguments: {
      handler(val) {
        if (!arraysEqual(val, this.distortionArgumentsModel)) {
          this.distortionArgumentsModel = val.slice();
        }
      },
      immediate: true
    },

    distortionArgumentsModel(val) {
      if (!arraysEqual(val, this.distortionArguments)) {
        this.setDistortionArguments(val);
      }
    }
  },

  methods: {
    ...mapMutations('playground', {
      setDistortion: SET_DISTORTION,
      setDistortionArguments: SET_DISTORTION_ARGUMENTS,
    }),

    onPickSourceApex({location, offset}) {
      if (this.sourceImage) {
        let x, y;

        switch (location) {
          case 'tl':
            x = 0;
            y = 0;
            break;

          case 'tr':
            x = this.sourceImage.width - 1;
            y = 0;
            break;

          case 'br':
            x = this.sourceImage.width - 1;
            y = this.sourceImage.height - 1;
            break;

          case 'bl':
            x = 0;
            y = this.sourceImage.height - 1;
            break;
        }

        x += this.viewportOffset.x;
        y += this.viewportOffset.y;

        this.distortionArgumentsModel.splice(offset, 2, x, y);
      }
    }
  }
}
</script>