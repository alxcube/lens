<template>
    <VMenu
            ref="menu"
            v-model="menu"
            :close-on-content-click="false"
            :close-on-click="false"
            :return-value.sync="color"
            transition="scale-transition"
            offset-y
            min-width="290px"
            :disabled="disabled"
    >
        <template v-slot:activator="{ on }">
            <VInput
                    :label="label"
            >
                <div class="transparent-backdrop" v-on="on">
                    <div class="color-sample" :class="{disabled: !!disabled}" :style="{backgroundColor: sheetColor}"></div>
                </div>
            </VInput>
        </template>

        <VCard>
            <VColorPicker
                    v-model="color"
                    :hide-mode-switch="true"
                    mode="rgba"
            />

            <VCardActions>
                <VBtn small @click="$refs.menu.save(color)" color="primary">
                    Ok
                </VBtn>

                <VBtn small @click="$refs.menu.save({r: 0, g: 0, b: 0, a: 0})" color="secondary">
                    Transparent
                </VBtn>

                <VBtn small @click="menu = false">
                    Cancel
                </VBtn>
            </VCardActions>
        </VCard>
    </VMenu>
</template>

<script>
  function alphaFractToQuantum(fract) {
    return Math.round(fract * 255);
  }

  function alphaQuantumToFract(quantum) {
    return quantum / 255;
  }

  function rgbaObjectToArray({r, g, b, a}) {
    return [
      r, g, b,
      alphaFractToQuantum(a)
    ];
  }

  function arrayToRgbaObject([r, g, b, a]) {
    a = alphaQuantumToFract(a);

    return {r, g, b, a};
  }

  function isSameColor(rgba1, rgba2) {
    return rgba1.r === rgba2.r  && rgba1.g === rgba2.g && rgba1.b === rgba2.b && rgba1.a === rgba2.a;
  }

  export default {
    name: 'ColorInput',

    props: {
      value: {
        type: Array,
        default() {
          return [255, 255, 255, 255];
        }
      },

      label: String,

      disabled: Boolean
    },

    data() {
      return {
        menu: false,
        color: arrayToRgbaObject(this.value)
      };
    },

    computed: {
      sheetColor() {
        return `rgba(${this.color.r}, ${this.color.g}, ${this.color.b}, ${this.color.a})`;
      }
    },

    watch: {
      color(newColor, oldColor) {
        if (!isSameColor(newColor, oldColor)) {
          this.$emit('input', rgbaObjectToArray(newColor));
        }
      }
    }
  }
</script>

<style scoped lang="scss">
    .transparent-backdrop {
        background-image: url(data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAAGXRFWHRTb2Z0d2FyZQBBZG9iZSBJbWFnZVJlYWR5ccllPAAAAyJpVFh0WE1MOmNvbS5hZG9iZS54bXAAAAAAADw/eHBhY2tldCBiZWdpbj0i77u/IiBpZD0iVzVNME1wQ2VoaUh6cmVTek5UY3prYzlkIj8+IDx4OnhtcG1ldGEgeG1sbnM6eD0iYWRvYmU6bnM6bWV0YS8iIHg6eG1wdGs9IkFkb2JlIFhNUCBDb3JlIDUuMy1jMDExIDY2LjE0NTY2MSwgMjAxMi8wMi8wNi0xNDo1NjoyNyAgICAgICAgIj4gPHJkZjpSREYgeG1sbnM6cmRmPSJodHRwOi8vd3d3LnczLm9yZy8xOTk5LzAyLzIyLXJkZi1zeW50YXgtbnMjIj4gPHJkZjpEZXNjcmlwdGlvbiByZGY6YWJvdXQ9IiIgeG1sbnM6eG1wPSJodHRwOi8vbnMuYWRvYmUuY29tL3hhcC8xLjAvIiB4bWxuczp4bXBNTT0iaHR0cDovL25zLmFkb2JlLmNvbS94YXAvMS4wL21tLyIgeG1sbnM6c3RSZWY9Imh0dHA6Ly9ucy5hZG9iZS5jb20veGFwLzEuMC9zVHlwZS9SZXNvdXJjZVJlZiMiIHhtcDpDcmVhdG9yVG9vbD0iQWRvYmUgUGhvdG9zaG9wIENTNiAoV2luZG93cykiIHhtcE1NOkluc3RhbmNlSUQ9InhtcC5paWQ6N0I2OTM4MUI0QzA3MTFFQTk5ODI5NEYwRTg3RDIzMDQiIHhtcE1NOkRvY3VtZW50SUQ9InhtcC5kaWQ6N0I2OTM4MUM0QzA3MTFFQTk5ODI5NEYwRTg3RDIzMDQiPiA8eG1wTU06RGVyaXZlZEZyb20gc3RSZWY6aW5zdGFuY2VJRD0ieG1wLmlpZDo3QjY5MzgxOTRDMDcxMUVBOTk4Mjk0RjBFODdEMjMwNCIgc3RSZWY6ZG9jdW1lbnRJRD0ieG1wLmRpZDo3QjY5MzgxQTRDMDcxMUVBOTk4Mjk0RjBFODdEMjMwNCIvPiA8L3JkZjpEZXNjcmlwdGlvbj4gPC9yZGY6UkRGPiA8L3g6eG1wbWV0YT4gPD94cGFja2V0IGVuZD0iciI/PgAiQgsAAABWSURBVHjaYmRgYJBiQAJCQkJMb9++1WNAA0zoAt+/f//PgAUwMRAJMBRKSkoyY1PIIiUlxfzjx4//UEVMV69e/YNNIeP///+9MAQZGS9Qz430UwgQYAAyfBOo6ecabAAAAABJRU5ErkJggg==);
        background-repeat: repeat;
        width: 100%;
        height: 20px;
        margin-top: 10px;
        border: #aaa 1px solid;

        .color-sample {
            width: 100%;
            height: 100%;
            cursor: pointer;

            &.disabled {
                cursor: default;
            }
        }
    }

    ::v-deep .v-label {
        transform-origin: top left;
        transform: translateY(-10px) scale(0.75);
        position: absolute!important;
        left: 0;
    }
</style>