<template>
  <div class="coords-pair">
    <VRow dense>
      <VCol cols="6">
        <VTextField
            v-model.number="xModel"
            :label="xLabel"
            type="number"
            dense
            outlined
            :disabled="disabled"
            :error-messages="xErrors"
        />
      </VCol>

      <VCol cols="6">
        <VTextField
            v-model.number="yModel"
            :label="yLabel"
            type="number"
            dense
            outlined
            :disabled="disabled"
            :error-messages="yErrors"
        />
      </VCol>
    </VRow>
  </div>
</template>

<script>
function makeNumberProxy(prop) {
  const event = `update:${prop}`;
  return {
    get() {
      let val = parseFloat(this[prop]);
      if (isNaN(val)) {
        val = 0;
      }
      return val;
    },

    set(val) {
      val = parseFloat(val);
      if (isNaN(val)) {
        val = 0;
      }
      this.$emit(event, val);
    }
  };
}

export default {
  name: 'CoordsPair',

  props: {
    x: {
      type: Number,
      default: 0
    },

    y: {
      type: Number,
      default: 0
    },

    xLabel: {
      type: String,
      default: 'x'
    },

    yLabel: {
      type: String,
      default: 'y'
    },

    disabled: Boolean,

    xErrors: Array,

    yErrors: Array,
  },

  computed: {
    xModel: makeNumberProxy('x'),

    yModel: makeNumberProxy('y')
  }
}
</script>