import  lens from '@alxcube/lens';

export default {
  data() {
    return {
      options: {
        resample: true,
        filterPreset: 'ROBIDOUX',
        customFilterOptions: {
          filterFunc: 'cubicBC',
          filterFuncCubicBC_b: 0.37821575509399867,
          filterFuncCubicBC_c: 0.31089212245300067,
          windowFunc: 'box',
          windowFuncCubicBC_b: 0,
          windowFuncCubicBC_c: 0,
          support: 2,
          scale: 1.1685777620836932,
          blur: 1,
          windowSupport: 2
        },
        supersample: false,
        matteColor: [0, 0, 0, 0],
        bestFit: true,
        useCustomViewport: false,
        customViewport: {
          x1: 0,
          y1: 0,
          x2: 0,
          y2: 0
        }
      }
    };
  },

  methods: {
    buildDistortionOptions() {
      const options = {
        resample: this.options.resample,
        filter: this.buildFilter(),
        supersample: this.options.supersample,
        matteColor: this.options.matteColor,
        bestFit: this.options.bestFit
      };

      if (this.options.useCustomViewport) {
        options.viewport = new lens.Viewport(
          this.options.customViewport.x1,
          this.options.customViewport.y1,
          this.options.customViewport.x2,
          this.options.customViewport.y2
        );
      }

      return options;
    },

    buildFilter() {
      if (this.options.filterPreset !== 'CUSTOM') {
        return lens.filterPresets[this.options.filterPreset];
      }

      return new lens.filter.Filter(
        this.buildFilterFunction(),
        this.buildWindowFunction(),
        this.options.customFilterOptions.support,
        this.options.customFilterOptions.scale,
        this.options.customFilterOptions.blur,
        this.options.customFilterOptions.windowSupport
      );
    },

    buildFilterFunction() {
      const name = this.options.customFilterOptions.filterFunc;

      switch (name) {
        case 'cubicBC':
          return lens.filter.filterFunctions.cubicBC(
            this.options.customFilterOptions.filterFuncCubicBC_b,
            this.options.customFilterOptions.filterFuncCubicBC_c
          );

        default:
          return lens.filter.filterFunctions[name]();
      };
    },

    buildWindowFunction() {
      const name = this.options.customFilterOptions.windowFunc;

      switch (name) {
        case 'cubicBC':
          return lens.filter.filterFunctions.cubicBC(
            this.options.customFilterOptions.windowFuncCubicBC_b,
            this.options.customFilterOptions.windowFuncCubicBC_c
          );

        default:
          return lens.filter.filterFunctions[name]();
      };
    }

  }
};