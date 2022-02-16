module.exports = {
  presets: [
    [
      '@babel/env',
      {
        debug: false,
        targets: {
          'ie': '11'
        },
        useBuiltIns: 'usage',
        corejs: 3
      }
    ]
  ]
};