<template>
  <div>
    <VRow dense>
      <VCol cols="4"
            v-for="(label, index) in coeffNames"
            :key="label"
      >
        <VTextField
            type="number"
            :label="label"
            dense
            outlined
            :value="localValue[index]"
            @change="setValue(index, $event)"
            :disabled="disabled"
            :error-messages="getValidationErrors(`args.${index}`)"
        />
      </VCol>
    </VRow>
  </div>
</template>

<script>
import distortionArgumentsMixin from "./distortionArgumentsMixin";
import {mapGetters} from "vuex";

export default {
  name: 'PerspectiveMatrix',

  mixins: [distortionArgumentsMixin],

  data() {
    return {
      coeffNames: ['sx', 'ry', 'tx', 'rx', 'sy', 'ty', 'px', 'py'],
    };
  },

  computed: {
    ...mapGetters('playground', [
      'getValidationErrors'
    ]),
  }
}
</script>