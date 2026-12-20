# FilterName enum

Enum of built-in filter presets names. These are ImageMagick's `-filter` names. Each preset is set up as ImageMagick
7.1.2 `AcquireResizeFilter()` sets the filter up for `-distort` (cylindrical, EWA use), so Lens and ImageMagick give
the same output for the same filter. See [EWA Resampling and Filters](/guide/basic-concepts/ewa-resampling-and-filters)
for which filter to pick.

```ts
enum FilterName {
  ROBIDOUX = "Robidoux",
  ROBIDOUX_SHARP = "RobidouxSharp",
  BOX = "Box",
  TRIANGLE = "Triangle",
  HERMITE = "Hermite",
  HANN = "Hann",
  HAMMING = "Hamming",
  BLACKMAN = "Blackman",
  GAUSSIAN = "Gaussian",
  QUADRATIC = "Quadratic",
  CUBIC = "Cubic",
  CATROM = "Catrom",
  MITCHELL = "Mitchell",
  JINC = "Jinc",
  SINC = "Sinc",
  SINC_FAST = "SincFast",
  KAISER = "Kaiser",
  WELCH = "Welch",
  PARZEN = "Parzen",
  BOHMAN = "Bohman",
  BARTLETT = "Bartlett",
  LAGRANGE = "Lagrange",
  LANCZOS = "Lanczos",
  LANCZOS_SHARP = "LanczosSharp",
  LANCZOS_2 = "Lanczos2",
  LANCZOS_2_SHARP = "Lanczos2Sharp",
  COSINE = "Cosine",
  SPLINE = "Spline",
  LANCZOS_RADIUS = "LanczosRadius",
  CUBIC_SPLINE = "CubicSpline",
}
```

## Presets values

`Scale` is the window function's first zero crossing divided by the support (ImageMagick's `ResizeFilter.scale`).
With a `Box` window it has no effect. `Support` is the cylindrical support: the 3-lobe and 2-lobe Jinc filters use
the Jinc zero crossings `3.2383154841662362` and `2.2331305943815286`. The working support is `support * blur`.

### ROBIDOUX

Keys cubic tuned for EWA. ImageMagick's default filter for `-distort`.

- Filter function: [CUBIC_BC](/api/weighting-function-name#cubic-bc)
- Filter function factory arguments: B = `0.3782157550939987`, C = `0.3108921224530007`
- Window function: [BOX](/api/weighting-function-name#box)
- Window function factory arguments: -
- Support: `2`
- Scale: `0.25`
- Blur: `1`

---

### ROBIDOUX_SHARP

Slightly sharper version of Robidoux. The Lens default filter.

- Filter function: [CUBIC_BC](/api/weighting-function-name#cubic-bc)
- Filter function factory arguments: B = `0.2620145123990142`, C = `0.3689927438004929`
- Window function: [BOX](/api/weighting-function-name#box)
- Window function factory arguments: -
- Support: `2`
- Scale: `0.25`
- Blur: `1`

---

### BOX

Equal weights. Cylindrical support is `sqrt(2)/2`, as in ImageMagick.

- Filter function: [BOX](/api/weighting-function-name#box)
- Filter function factory arguments: -
- Window function: [BOX](/api/weighting-function-name#box)
- Window function factory arguments: -
- Support: `0.7071067811865476`
- Scale: `0.7071067811865475`
- Blur: `1`

---

### TRIANGLE

Triangle (cone) filter.

- Filter function: [TRIANGLE](/api/weighting-function-name#triangle)
- Filter function factory arguments: -
- Window function: [BOX](/api/weighting-function-name#box)
- Window function factory arguments: -
- Support: `1`
- Scale: `0.5`
- Blur: `1`

---

### HERMITE

Hermite cubic (B = 0, C = 0).

- Filter function: [CUBIC_BC](/api/weighting-function-name#cubic-bc)
- Filter function factory arguments: B = `0`, C = `0`
- Window function: [BOX](/api/weighting-function-name#box)
- Window function factory arguments: -
- Support: `1`
- Scale: `0.5`
- Blur: `1`

---

### HANN

Hann-windowed 3-lobe Jinc.

- Filter function: [JINC](/api/weighting-function-name#jinc)
- Filter function factory arguments: -
- Window function: [HANN](/api/weighting-function-name#hann)
- Window function factory arguments: -
- Support: `3.238315484166236`
- Scale: `0.3088025255382023`
- Blur: `1`

---

### HAMMING

Hamming-windowed 3-lobe Jinc.

- Filter function: [JINC](/api/weighting-function-name#jinc)
- Filter function factory arguments: -
- Window function: [HAMMING](/api/weighting-function-name#hamming)
- Window function factory arguments: -
- Support: `3.238315484166236`
- Scale: `0.3088025255382023`
- Blur: `1`

---

### BLACKMAN

Blackman-windowed 3-lobe Jinc.

- Filter function: [JINC](/api/weighting-function-name#jinc)
- Filter function factory arguments: -
- Window function: [BLACKMAN](/api/weighting-function-name#blackman)
- Window function factory arguments: -
- Support: `3.238315484166236`
- Scale: `0.3088025255382023`
- Blur: `1`

---

### GAUSSIAN

Gaussian with sigma 0.5.

- Filter function: [GAUSSIAN](/api/weighting-function-name#gaussian)
- Filter function factory arguments: sigma = `0.5`
- Window function: [BOX](/api/weighting-function-name#box)
- Window function factory arguments: -
- Support: `2`
- Scale: `0.25`
- Blur: `1`

---

### QUADRATIC

Quadratic B-spline approximation of Gaussian.

- Filter function: [QUADRATIC](/api/weighting-function-name#quadratic)
- Filter function factory arguments: -
- Window function: [BOX](/api/weighting-function-name#box)
- Window function factory arguments: -
- Support: `1.5`
- Scale: `0.3333333333333333`
- Blur: `1`

---

### CUBIC

Cubic B-spline (B = 1, C = 0).

- Filter function: [CUBIC_BC](/api/weighting-function-name#cubic-bc)
- Filter function factory arguments: B = `1`, C = `0`
- Window function: [BOX](/api/weighting-function-name#box)
- Window function factory arguments: -
- Support: `2`
- Scale: `0.25`
- Blur: `1`

---

### CATROM

Catmull-Rom cubic (B = 0, C = 1/2).

- Filter function: [CUBIC_BC](/api/weighting-function-name#cubic-bc)
- Filter function factory arguments: B = `0`, C = `0.5`
- Window function: [BOX](/api/weighting-function-name#box)
- Window function factory arguments: -
- Support: `2`
- Scale: `0.25`
- Blur: `1`

---

### MITCHELL

Mitchell-Netravali cubic (B = C = 1/3).

- Filter function: [CUBIC_BC](/api/weighting-function-name#cubic-bc)
- Filter function factory arguments: B = `0.3333333333333333`, C = `0.3333333333333333`
- Window function: [BOX](/api/weighting-function-name#box)
- Window function factory arguments: -
- Support: `2`
- Scale: `0.25`
- Blur: `1`

---

### JINC

Raw (unwindowed) 3-lobe Jinc.

- Filter function: [JINC](/api/weighting-function-name#jinc)
- Filter function factory arguments: -
- Window function: [BOX](/api/weighting-function-name#box)
- Window function factory arguments: -
- Support: `3.238315484166236`
- Scale: `0.15440126276910116`
- Blur: `1`

---

### SINC

Raw (unwindowed) 4-lobe Sinc. Requested by name, so ImageMagick doesn't promote it to Jinc.

- Filter function: [SINC](/api/weighting-function-name#sinc)
- Filter function factory arguments: -
- Window function: [BOX](/api/weighting-function-name#box)
- Window function factory arguments: -
- Support: `4`
- Scale: `0.125`
- Blur: `1`

---

### SINC_FAST

Raw 4-lobe fast Sinc approximation (ImageMagick Q16 coefficients). Not promoted to Jinc.

- Filter function: [SINC_FAST](/api/weighting-function-name#sinc-fast)
- Filter function factory arguments: -
- Window function: [BOX](/api/weighting-function-name#box)
- Window function factory arguments: -
- Support: `4`
- Scale: `0.125`
- Blur: `1`

---

### KAISER

Kaiser-windowed 3-lobe Jinc, beta 6.5.

- Filter function: [JINC](/api/weighting-function-name#jinc)
- Filter function factory arguments: -
- Window function: [KAISER](/api/weighting-function-name#kaiser)
- Window function factory arguments: beta = `6.5`
- Support: `3.238315484166236`
- Scale: `0.3088025255382023`
- Blur: `1`

---

### WELCH

Same as `LANCZOS`: ImageMagick maps Welch to a Lanczos filter, and cylindrical Lanczos replaces the Welch window by Jinc.

- Filter function: [JINC](/api/weighting-function-name#jinc)
- Filter function factory arguments: -
- Window function: [JINC](/api/weighting-function-name#jinc)
- Window function factory arguments: -
- Support: `3.238315484166236`
- Scale: `0.3766371427460012`
- Blur: `1`

---

### PARZEN

3-lobe Jinc windowed by a cubic B-spline.

- Filter function: [JINC](/api/weighting-function-name#jinc)
- Filter function factory arguments: -
- Window function: [CUBIC_BC](/api/weighting-function-name#cubic-bc)
- Window function factory arguments: B = `1`, C = `0`
- Support: `3.238315484166236`
- Scale: `0.6176050510764046`
- Blur: `1`

---

### BOHMAN

Bohman-windowed 3-lobe Jinc.

- Filter function: [JINC](/api/weighting-function-name#jinc)
- Filter function factory arguments: -
- Window function: [BOHMAN](/api/weighting-function-name#bohman)
- Window function factory arguments: -
- Support: `3.238315484166236`
- Scale: `0.3088025255382023`
- Blur: `1`

---

### BARTLETT

Triangle-windowed 3-lobe Jinc.

- Filter function: [JINC](/api/weighting-function-name#jinc)
- Filter function factory arguments: -
- Window function: [TRIANGLE](/api/weighting-function-name#triangle)
- Window function factory arguments: -
- Support: `3.238315484166236`
- Scale: `0.3088025255382023`
- Blur: `1`

---

### LAGRANGE

Lagrange-4 (piecewise cubic) approximation of Sinc.

- Filter function: [LAGRANGE](/api/weighting-function-name#lagrange)
- Filter function factory arguments: -
- Window function: [BOX](/api/weighting-function-name#box)
- Window function factory arguments: -
- Support: `2`
- Scale: `0.25`
- Blur: `1`

---

### LANCZOS

3-lobe Jinc-windowed Jinc (cylindrical Lanczos).

- Filter function: [JINC](/api/weighting-function-name#jinc)
- Filter function factory arguments: -
- Window function: [JINC](/api/weighting-function-name#jinc)
- Window function factory arguments: -
- Support: `3.238315484166236`
- Scale: `0.3766371427460012`
- Blur: `1`

---

### LANCZOS_SHARP

Slightly sharpened Lanczos.

- Filter function: [JINC](/api/weighting-function-name#jinc)
- Filter function factory arguments: -
- Window function: [JINC](/api/weighting-function-name#jinc)
- Window function factory arguments: -
- Support: `3.238315484166236`
- Scale: `0.3766371427460012`
- Blur: `0.9812505644269356`

---

### LANCZOS_2

2-lobe Lanczos.

- Filter function: [JINC](/api/weighting-function-name#jinc)
- Filter function factory arguments: -
- Window function: [JINC](/api/weighting-function-name#jinc)
- Window function factory arguments: -
- Support: `2.2331305943815285`
- Scale: `0.5461704274417034`
- Blur: `1`

---

### LANCZOS_2_SHARP

Sharpened 2-lobe Lanczos.

- Filter function: [JINC](/api/weighting-function-name#jinc)
- Filter function factory arguments: -
- Window function: [JINC](/api/weighting-function-name#jinc)
- Window function factory arguments: -
- Support: `2.2331305943815285`
- Scale: `0.5461704274417034`
- Blur: `0.9549963639785485`

---

### COSINE

Same as `LANCZOS`: ImageMagick maps Cosine to a Lanczos filter, and cylindrical Lanczos replaces the Cosine window by Jinc.

- Filter function: [JINC](/api/weighting-function-name#jinc)
- Filter function factory arguments: -
- Window function: [JINC](/api/weighting-function-name#jinc)
- Window function factory arguments: -
- Support: `3.238315484166236`
- Scale: `0.3766371427460012`
- Blur: `1`

---

### SPLINE

Cubic B-spline, same as `CUBIC`.

- Filter function: [CUBIC_BC](/api/weighting-function-name#cubic-bc)
- Filter function factory arguments: B = `1`, C = `0`
- Window function: [BOX](/api/weighting-function-name#box)
- Window function factory arguments: -
- Support: `2`
- Scale: `0.25`
- Blur: `1`

---

### LANCZOS_RADIUS

Lanczos blurred so that its working support is exactly 3.

- Filter function: [JINC](/api/weighting-function-name#jinc)
- Filter function factory arguments: -
- Window function: [JINC](/api/weighting-function-name#jinc)
- Window function factory arguments: -
- Support: `3.238315484166236`
- Scale: `0.3766371427460012`
- Blur: `0.9264075766146068`

---

### CUBIC_SPLINE

2-lobe cubic spline.

- Filter function: [CUBIC_SPLINE](/api/weighting-function-name#cubic-spline)
- Filter function factory arguments: -
- Window function: [BOX](/api/weighting-function-name#box)
- Window function factory arguments: -
- Support: `2`
- Scale: `0.25`
- Blur: `1`
