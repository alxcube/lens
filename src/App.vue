<template>
  <VApp>
    <VNavigationDrawer
        v-model="drawer"
        app
        clipped
        temporary
    >
      <NavMenu
          :items="menuItems"
      />
    </VNavigationDrawer>

    <VAppBar
        app
        clipped-left
    >
      <VAppBarNavIcon @click.stop="drawer = !drawer"/>

      <RouterLink :to="{path: '/'}" class="d-flex align-center">
        <VImg
            :src="require('./img/lens-logo-96x96.png')"
            alt="Lens Logo"
            height="48"
            width="48"
        />
      </RouterLink>

      <VToolbarTitle class="ml-2">
        LENS <small>{{ $route.meta.subtitle }}</small>
      </VToolbarTitle>

      <VSpacer/>
    </VAppBar>

    <VMain>
      <RouterView/>
    </VMain>

    <VFooter app>
      <span class="grey--text body-2">&copy; 2020 Alexander Alexandrov (alxcube)</span>
    </VFooter>

    <VSnackbar v-model="showErrorMessage" color="error" top>
      {{ errorMessage }}
    </VSnackbar>
  </VApp>
</template>

<script>
import NavMenu from "@/components/NavMenu/NavMenu";
const BASE_URL = process.env.VUE_APP_BASE_URL;

const menuItems = [
  {
    title: 'Home',
    to: {name: 'home'}
  },
  {
    title: 'Playground',
    to: {name: 'playground'}
  },
  {
    title: 'Documentation',
    href: 'docs',
    target: '_blank'
  },
  {
    title: 'Tutorials',
    href: '#',
    children: [
      {
        title: 'Basic Usage',
        to: {name: 'tutorials.basic-usage'}
      },
      {
        title: 'Basic Concepts',
        children: [
          {
            title: 'ImageAdapter Interface',
            to: {name: 'tutorials.basic-concepts.image-adapter'}
          },
          {
            title: 'Reverse Pixel Mapping',
            to: {name: 'tutorials.basic-concepts.reverse-pixel-mapping'}
          },
          {
            title: 'Pixel Color Lookup',
            to: {name: 'tutorials.basic-concepts.pixel-color-lookup'}
          },
          {
            title: 'EWA Resampling And Filters',
            to: {name: 'tutorials.basic-concepts.ewa-resampling-and-filters'}
          },
          {
            title: 'Virtual Pixels And Matte',
            to: {name: 'tutorials.basic-concepts.virtual-pixels-and-matte'}
          },
          {
            title: 'Virtual Viewport',
            to: {name: 'tutorials.basic-concepts.virtual-viewport'}
          }
        ]
      },
      {
        title: 'Distortion',
        children: [
          {
            title: 'Affine',
            to: {name: 'tutorials.distortion.affine'}
          },
          {
            title: 'Perspective',
            to: {name: 'tutorials.distortion.perspective'}
          },
          {
            title: 'Arc',
            to: {name: 'tutorials.distortion.arc'}
          }
        ]
      }
    ]
  },
  {
    title: 'Examples',
    children: [
      {
        title: 'Complex Drawing',
        children: [
          {
            title: '3D Cube',
            to: {
              name: 'examples.drawing-3d-cube'
            }
          }
        ]
      },
      {
        title: 'Affine',
        children: [
          {
            title: '1 Point Affine',
            to: {
              name: 'examples.one-point-affine'
            }
          },
          {
            title: '2 Points Affine',
            to: {
              name: 'examples.two-points-affine'
            }
          },
          {
            title: '3 Points Affine',
            to: {
              name: 'examples.three-points-affine'
            }
          },
        ]
      },
      {
        title: 'Perspective',
        children: [
          {
            title: 'Perspective control',
            to: {
              name: 'examples.perspective-control'
            }
          },
          {
            title: 'Drawing 3d Box',
            to: {
              name: 'examples.drawing-3d-box'
            }
          }
        ]
      },
      {
        title: 'Arc',
        children: [
          {
            title: 'Darawing Radiation Sign',
            to: {
              name: 'examples.drawing-radiation-sign'
            }
          },
          {
            title: 'Arc text',
            to: {
              name: 'examples.arc-text'
            }
          }
        ]
      }
    ]
  },
  {
    title: 'Reference',
    href: `${BASE_URL}/docs/v1.x`,
    target: '_blank'
  },
  {
    title: 'GitHub',
    href: 'https://github.com/alxcube/lens',
    target: '_blank'
  },
];

export default {
  name: 'App',

  components: {
    NavMenu,
  },

  data() {
    return {
      drawer: false,
      showErrorMessage: false,
      errorMessage: null,
      menuItems
    };
  },

  errorCaptured(err) {
    this.errorMessage = err;
    this.showErrorMessage = true;
  }
}
</script>