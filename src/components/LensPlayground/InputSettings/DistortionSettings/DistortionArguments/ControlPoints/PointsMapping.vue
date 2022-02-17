<template>
  <div class="points-mapping d-flex">
    <VRow dense class="flex-grow-1">
      <VCol cols="6">
        <CoordsPair
            :x-label="uLabel"
            :y-label="vLabel"
            :x.sync="uModel"
            :y.sync="vModel"
            :disabled="disabled"
            :x-errors="uErrors"
            :y-errors="vErrors"
        />
      </VCol>

      <VCol cols="6">
        <CoordsPair
            :x-label="xLabel"
            :y-label="yLabel"
            :x.sync="xModel"
            :y.sync="yModel"
            :disabled="disabled"
            :x-errors="xErrors"
            :y-errors="yErrors"
        />
      </VCol>
    </VRow>

    <VMenu left v-model="showMenu" v-if="!waitingForPoint">
      <template v-slot:activator="{on}">
        <VBtn icon class="mt-2 ml-2" v-on="on" :disabled="disabled">
          <VIcon>mdi-dots-vertical</VIcon>
        </VBtn>
      </template>

      <VList>
        <VMenu :offset-x="true" left>
          <template v-slot:activator="{on}">
            <VListItem v-on="on">
              <VListItemTitle>
                <VIcon>mdi-menu-left</VIcon>
                Pick Source Point
              </VListItemTitle>
            </VListItem>
          </template>

          <VList>
            <VListItem @click="pickPoint(false)">
              <VListItemIcon>
                <VIcon>mdi-target</VIcon>
              </VListItemIcon>
              <VListItemTitle>
                From Image
              </VListItemTitle>
            </VListItem>

            <VListItem @click="pickApex('tl')">
              <VListItemIcon>
                <VIcon>mdi-arrow-top-left</VIcon>
              </VListItemIcon>
              <VListItemTitle>
                Image Top Left
              </VListItemTitle>
            </VListItem>

            <VListItem @click="pickApex('tr')">
              <VListItemIcon>
                <VIcon>mdi-arrow-top-right</VIcon>
              </VListItemIcon>
              <VListItemTitle>
                Image Top Right
              </VListItemTitle>
            </VListItem>

            <VListItem @click="pickApex('bl')">
              <VListItemIcon>
                <VIcon>mdi-arrow-bottom-left</VIcon>
              </VListItemIcon>
              <VListItemTitle>
                Image Bottom Left
              </VListItemTitle>
            </VListItem>

            <VListItem @click="pickApex('br')">
              <VListItemIcon>
                <VIcon>mdi-arrow-bottom-right</VIcon>
              </VListItemIcon>
              <VListItemTitle>
                Image Bottom Right
              </VListItemTitle>
            </VListItem>
          </VList>
        </VMenu>

        <VListItem @click="pickPoint(true)">
          <VListItemIcon>
            <VIcon>mdi-target-variant</VIcon>
          </VListItemIcon>
          <VListItemTitle>
            Pick Destination Point
          </VListItemTitle>
        </VListItem>

        <VListItem :disabled="!enableDeletion" @click="$emit('remove-control-point')">
          <VListItemTitle>
            Remove Mapping
          </VListItemTitle>
        </VListItem>
      </VList>
    </VMenu>

    <VBtn v-else icon class="mt-2 ml-2" @click="cancelPickPoint">
      <VIcon>mdi-cancel</VIcon>
    </VBtn>
  </div>
</template>

<script>
import CoordsPair from './CoordsPair';
import {SET_IMAGE_POINT_SETTER_FN} from "../../../../../../store/modules/playground";
import {mapMutations, mapGetters, mapState} from "vuex";

function createComputed(prop) {
  const event = `update:${prop}`;
  return {
    get() {
      return this[prop];
    },

    set(value) {
      this.$emit(event, value);
    }
  };
}

export default {
  name: 'PointsMapping',

  components: {
    CoordsPair
  },

  props: {
    u: {
      type: Number,
      default: 0
    },

    v: {
      type: Number,
      default: 0
    },

    x: {
      type: Number,
      default: 0
    },

    y: {
      type: Number,
      default: 0
    },

    index: Number,

    disabled: Boolean,

    enableDeletion: {
      type: Boolean,
      default: true
    }
  },

  data() {
    return {
      showMenu: false,
      waitingForPoint: false,
    };
  },

  computed: {
    ...mapState('playground', [
        'sourceImage',
        'distortionOptions'
    ]),

    ...mapGetters('playground', [
        'isSettingImagePoint',
        'getValidationErrors',
    ]),

    uModel: createComputed('u'),
    vModel: createComputed('v'),
    xModel: createComputed('x'),
    yModel: createComputed('y'),

    labelIndex() {
      return this.index !== undefined ? this.index : '';
    },

    uLabel() {
      return `u${this.labelIndex}`;
    },

    vLabel() {
      return `v${this.labelIndex}`;
    },

    xLabel() {
      return `x${this.labelIndex}`;
    },

    yLabel() {
      return `y${this.labelIndex}`;
    },

    viewportOffset() {
      if (this.distortionOptions.imageViewportOffset) {
        const [x, y] = this.distortionOptions.imageViewportOffset;
        return {x, y};
      }
      return {x: 0, y: 0};
    },

    uErrors() {
      return this.getValidationErrors(`args.${(this.index * 4)}`);
    },

    vErrors() {
      return this.getValidationErrors(`args.${(this.index * 4 + 1)}`);
    },

    xErrors() {
      return this.getValidationErrors(`args.${(this.index * 4 + 2)}`);
    },

    yErrors() {
      return this.getValidationErrors(`args.${(this.index * 4 + 3)}`)
    },
  },

  methods: {
    ...mapMutations('playground', {
      setImagePointSetter: SET_IMAGE_POINT_SETTER_FN,
    }),

    pickApex(location) {
      let x, y;
      const offset = this.viewportOffset;
      switch (location) {
        case 'tl':
        default:
          x = 0;
          y = 0;
          break;
        case 'tr':
          x = this.sourceImage.width - 1;
          y = 0;
          break;
        case 'bl':
          x = 0;
          y = this.sourceImage.height - 1;
          break;
        case 'br':
          x = this.sourceImage.width - 1;
          y = this.sourceImage.height - 1;
          break;
      }
      x += offset.x;
      y += offset.y;
      this.uModel = x;
      this.vModel = y;
      this.showMenu = false;
    },

    pickPoint(isDestination = false) {
      const setter = ({x, y}) => {
        if (isDestination) {
          this.xModel = x;
          this.yModel = y;
        } else {
          const offset = this.viewportOffset;
          this.uModel = x + offset.x;
          this.vModel = y + offset.y;
        }
        this.waitingForPoint = false;
      };
      this.waitingForPoint = true;
      this.setImagePointSetter(setter);
      this.showMenu = false;
    },

    cancelPickPoint() {
      this.setImagePointSetter(null);
      this.waitingForPoint = false;
    }
  }
}
</script>