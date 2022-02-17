<template>
  <div>
    <VTextField
        label="Processing Time"
        :value="distortionTimeString"
        readonly
        dense
        outlined
    />

    <h5 class="mt-3">Output Viewport</h5>

    <VRow dense>
      <VCol
          v-for="(value, key) in distortionViewport"
          :key="key"
          :cols="key === 'width' || key === 'height' ? 6 : 3"
      >
        <VTextField
            :label="key"
            :value="value"
            readonly
            dense
            outlined
        />
      </VCol>
    </VRow>

    <VBtn @click="onUseAsSource">
      Use As Source Image
    </VBtn>
  </div>
</template>

<script>
import {mapGetters, mapMutations} from "vuex";
import {SET_DISTORTION_RESULT, SET_SOURCE_IMAGE} from "../../store/modules/playground";
import setsDistortionOptionsMixin from "./InputSettings/setsDistortionOptionsMixin";

export default {
  name: 'OutputInfo',

  mixins: [
      setsDistortionOptionsMixin,
  ],

  computed: {
    ...mapGetters('playground', [
        'distortionDuration',
        'distortionViewport',
        'distortedImage',
    ]),

    distortionTimeString() {
      if (this.distortionDuration === null) {
        return '-';
      }

      let msec = this.distortionDuration;
      let hours = Math.floor(msec / 3600000);
      msec -= hours * 3600000;
      let minutes = Math.floor(msec / 60000);
      msec -= minutes * 60000;
      let seconds = Math.floor(msec / 1000);
      msec -= seconds * 1000;
      let time = [];

      if (hours) {
        time.push(hours + ' h');
      }

      if (hours || minutes) {
        time.push((minutes < 10 ? '0' : '') + minutes + ' min');
      }

      let msecStr = (msec < 10 ? '00' : (msec < 100 ? '0' : '')) + msec;

      time.push(((hours || minutes) && seconds < 10 ? '0' : '') + seconds + '.' + msecStr + ' sec');

      return time.join(',');
    }
  },

  methods: {
    ...mapMutations('playground', {
      setDistortionResult: SET_DISTORTION_RESULT,
      setSourceImage: SET_SOURCE_IMAGE,
    }),

    onUseAsSource() {
      const sourceImage = this.distortedImage;
      const {x1: x, y1: y} = this.distortionViewport;
      const imageViewportOffset = [x, y];
      this.setDistortionResult(null);
      this.setSourceImage(sourceImage);
      this.setDistortionOptions({imageViewportOffset});
    }
  },
}
</script>