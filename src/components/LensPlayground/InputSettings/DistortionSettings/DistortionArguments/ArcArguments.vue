<template>
  <div>
    <VRow dense>
      <VCol
          v-for="({label, clearable, min, max}, index) in fields"
          cols="6"
          :key="label"
      >
        <VTextField
            type="number"
            :label="label"
            :value="localValue[index]"
            @change="setValue(index, $event)"
            :clearable="clearable"
            dense
            outlined
            :min="min"
            :max="max"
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
  name: 'ArcArguments',

  mixins: [distortionArgumentsMixin],

  computed: {
    ...mapGetters('playground', [
      'getValidationErrors'
    ]),

    fields() {
      return [
        {
          label: 'Arc Angle',
          clearable: false,
          min: 0.1,
          max: 360
        },
        {
          label: 'Rotation Angle',
          clearable: true
        },
        {
          label: 'Outer Radius',
          clearable: true
        },
        {
          label: 'Inner Radius',
          clearable: true,
          min: 0
        }
      ];
    },
  },

  methods: {
    emitInput() {
      let index;
      let value = this.getFilteredArray();

      for (let i = value.length - 1; i > 0; i--) {
        if (value[i] === null) {
          index = i;
        } else {
          break;
        }
      }

      if (index) {
        value.splice(index);
      }

      this.$emit('input', value);
    }
  }
}
</script>