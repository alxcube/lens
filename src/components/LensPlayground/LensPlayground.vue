<template>
  <div class="lens-playground d-flex align-stretch fill-height">
    <FileSelectionArea
        v-if="!sourceImage && !isLoadingImage"
        @input="onImageFileSelected"
        class="fill-height d-flex"
        style="width: 100%;"
    >
      <div class="d-flex align-content-center fill-height justify-center align-center">
        <p class="text-center">
          <VIcon size="100">mdi-image</VIcon>
          <br>
          <template v-if="!isMobile">
            Drag image here or click to select
          </template>
          <template v-else>
            Tap to select image
          </template>
        </p>
      </div>
    </FileSelectionArea>

    <VRow v-else dense class="fill-height">
      <VCol cols="12" md="8" lg="9">

        <ImageArea
            class="fill-height"
            v-if="sourceImage"
            :source-image="sourceImage"
            :distorted-image="distortedImage"
        />
      </VCol>

      <VCol cols="12" md="4" lg="3" class="d-none d-md-flex">
        <div class="relative-wrapper">
          <div class="absolute-wrapper">
            <VTabs v-model="inputOutputTab">
              <VTab>Input Settings</VTab>
              <VTab :disabled="isOutputTabDisabled">Output Info</VTab>

              <VTabItem>
                <VCard>
                  <VCardText>
                    <portal to="mobileInputSettings" :disabled="!isMobile">
                      <InputSettings
                          :disabled="isModuleBusy"
                      />
                    </portal>
                  </VCardText>
                </VCard>
              </VTabItem>

              <VTabItem>
                <VCard v-if="distortedImage">
                  <VCardText>
                    <portal to="mobileOutputInfo" :disabled="!isMobile">
                      <OutputInfo
                          class="mt-2"
                      />
                    </portal>
                  </VCardText>
                </VCard>
              </VTabItem>
            </VTabs>
          </div>
        </div>
      </VCol>
    </VRow>

    <VDialog
        v-if="isMobile"
        fullscreen
        v-model="showMobileInputSettings"
        transition="dialog-bottom-transition"
        scrollable
    >
      <VCard>
        <VToolbar>
          <VBtn icon @click.stop="closeInputSettingsDialog">
            <VIcon>mdi-close</VIcon>
          </VBtn>

          <VToolbarTitle>Input Settings</VToolbarTitle>
        </VToolbar>

        <VCardText>
          <PortalTarget name="mobileInputSettings"/>
        </VCardText>

        <VCardActions>
          <VBtn color="primary" @click.stop="onDistortBtnClick">
            <VIcon>mdi-camera-iris</VIcon> Distort
          </VBtn>
        </VCardActions>
      </VCard>
    </VDialog>

    <VDialog
        v-if="isMobile"
        fullscreen
        v-model="showMobileOutputInfo"
        transition="dialog-bottom-transition"
    >
      <VCard>
        <VToolbar>
          <VBtn icon @click.stop="closeOutputInfoDialog">
            <VIcon>mdi-close</VIcon>
          </VBtn>

          <VToolbarTitle>Output Info</VToolbarTitle>
        </VToolbar>

        <VCardText>
          <PortalTarget name="mobileOutputInfo"/>
        </VCardText>
      </VCard>
    </VDialog>

    <DistortionButton
        v-show="!!sourceImage"
        :mobile="isMobile"
        :loading="isPerformingDistortion"
        @distort="onDistortBtnClick()"
        @show-input-settings="openInputSettingsDialog()"
        @show-output-info="openOutputInfoDialog()"
        :show-output-info="!!distortedImage"
    />

    <VOverlay v-if="isModuleBusy">
      <VProgressCircular
          indeterminate
          size="100"
      />
    </VOverlay>
  </div>
</template>

<script>
import FileSelectionArea from "./FileSelectionArea";
import ImageArea from "./ImageArea/ImageArea";
import InputSettings from "./InputSettings/InputSettings";
import playground from "../../store/modules/playground";
import {mapState, mapActions, mapGetters} from 'vuex';
import {LOAD_IMAGE_FILE, PERFORM_DISTORTION} from "../../store/modules/playground";
import OutputInfo from "./OutputInfo";
import DistortionButton from "./DistortionButton";

export default {
  name: "LensPlayground",

  components: {
    FileSelectionArea,
    ImageArea,
    InputSettings,
    OutputInfo,
    DistortionButton,
  },

  data() {
    return {
      inputOutputTab:         0,
      showMobileInputSettings: false,
      showMobileOutputInfo: false,
      fab: false,
      // When set to number, write picked coords from this index to distortion args
      waitingForPoint: null
    };
  },

  computed: {
    ...mapState('playground', [
        'sourceImage',
        'isPerformingDistortion'
    ]),

    ...mapGetters('playground', {
      isModuleBusy: 'isBusy',
      isLoadingImage: 'isLoading',
      distortedImage: 'distortedImage',
    }),

    isMobile() {
      const breakpoint = this.$vuetify.breakpoint.name;
      return breakpoint === 'sm' || breakpoint === 'xs';
    },

    isOutputTabDisabled() {
      return !this.distortedImage;
    }
  },

  created() {
    if (!this.$store.hasModule('playground')) {
      this.$store.registerModule('playground', playground);
    }
  },

  methods: {
    ...mapActions('playground', {
      loadImageFile: LOAD_IMAGE_FILE,
      performDistortion: PERFORM_DISTORTION,
    }),

    /**
     *
     * @param {FileList|File[]|Blob[]|null} files
     * @returns {Promise<void>|void}
     */
    onImageFileSelected(files) {
      if (files && files.length) {
        return this.loadImageFile(files[0]);
      }
    },

    onDistortBtnClick() {
      this.closeInputSettingsDialog();
      this.closeOutputInfoDialog();

      this.inputOutputTab = 0;

      return this.performDistortion()
          .then(() => {
            this.inputOutputTab = 1;
          });
    },

    onPickPoint(offset) {
      if (this.isMobile) {
        this.closeInputSettingsDialog();
      }

      this.waitingForPoint = offset;
    },

    onPickPointCancel() {
      this.waitingForPoint = null;
    },

    onImagePlaneClick({x, y}) {
      if (this.waitingForPoint !== null) {
        this.setControlPoint(x, y, this.waitingForPoint);
        this.waitingForPoint = null;

        if (this.isMobile) {
          this.openInputSettingsDialog();
        }
      }
    },

    openInputSettingsDialog() {
      this.showMobileInputSettings = true;
    },

    closeInputSettingsDialog() {
      this.showMobileInputSettings = false;
    },

    openOutputInfoDialog() {
      this.showMobileOutputInfo = true;
    },

    closeOutputInfoDialog() {
      this.showMobileOutputInfo = false;
    }
  }
}
</script>

<style scoped lang="scss">

.relative-wrapper {
  position: relative;
  max-height: 100%;
  height: 100%;
  width: 100%;

  .absolute-wrapper {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    overflow-y: auto;
  }
}
</style>