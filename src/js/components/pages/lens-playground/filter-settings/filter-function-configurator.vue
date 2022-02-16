<template>
    <div>
        <VSelect
                :label="label"
                :items="filterFunctionNames"
                v-model="name"
                filled
                dense
        />

        <div v-if="name === 'cubicBC'">
            <VTextField
                    label="b"
                    v-model="cubicBC_b"
                    type="number"
                    dense
                    outlined
                    @change="emitInput"
            />

            <VTextField
                    label="c"
                    v-model="cubicBC_c"
                    type="number"
                    dense
                    outlined
                    @change="emitInput"
            />
        </div>
    </div>
</template>

<script>
  import lens from '@alxcube/lens';
  const {filter} = lens;

  function getFunctionData(filterFunction) {
    const name = filterFunction.filterFunctionName;
    const data = {name};

    if (name === 'cubicBC') {
      data.b = filterFunction.b;
      data.c = filterFunction.c;
    }

    return data;
  }

  export default {
    name: 'FilterFunctionConfigurator',

    props: {
      value: Function,

      label: String
    },

    data() {
      return {
        name: 'cubicBC',
        cubicBC_b: 0,
        cubicBC_c: 0
      };
    },

    computed: {
      filterFunctionNames() {
        return Object.keys(filter.filterFunctions);
      }
    },

    created() {
      if (this.value) {
        this.fillData(this.value);
      }
    },

    methods: {
      fillData(filterFunc) {
        const name = filterFunc.filterFunctionName;

        if (name === 'cubicBC') {
          this.cubicBC_b = filterFunc.b;
          this.cubicBC_c = filterFunc.c;
        }

        this.name = name;
      },

      createFunction() {
        switch (this.name) {
          case 'cubicBC':
            return filter.filterFunctions.cubicBC(
              this.cubicBC_b,
              this.cubicBC_c
            );

          default:
            return filter.filterFunctions[this.name]();
        }
      },

      emitInput() {
        this.$emit('input', this.createFunction());
      }
    },

    watch: {
      value(newValue) {
        this.fillData(newValue);
      },

      name(newName, oldName) {
        if (newName !== oldName) {
          this.emitInput();
        }
      }
    }
  }
</script>