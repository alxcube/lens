# Polynomial Distortion

The Polynomial distortion maps control points, like [Affine](/guide/distortions/affine) and
[Perspective](/guide/distortions/perspective), but fits a polynomial of a given order to them. Higher orders can bend
the image in more complex ways, e.g. to correct lens distortion or to register images that don't fit a simple model.

```ts
const result = await distort(image, "Polynomial", [3, ...controlPoints]);
```

| Source                                          | `Polynomial` of order 3 with 81 control points                 |
| ----------------------------------------------- | -------------------------------------------------------------- |
| ![Grid](/images/examples/polynomial/grid16.png) | ![Distorted](/images/examples/polynomial/grid16-distorted.png) |

See the [Polynomial Distortion](/examples/polynomial/polynomial-example) example.

[[toc]]

## Arguments

ImageMagick: `-distort Polynomial "order u0,v0 x0,y0 u1,v1 x1,y1 ..."`.

`[order, u0, v0, x0, y0, ..., uN, vN, xN, yN]`: the polynomial order, then control points as for
[Affine](/guide/distortions/affine#affine-arguments) (`u, v` is a source image point, `x, y` is where it goes in the
result).

The `order` is an integer from `1` to `5`, or `1.5`. Other values throw `InvalidArgument`. It sets how many terms
each equation has, and so the minimum number of control points:

| Order | Fit       | Terms and minimum control points |
| ----- | --------- | -------------------------------- |
| `1`   | affine    | 3                                |
| `1.5` | bilinear  | 4                                |
| `2`   | quadratic | 6                                |
| `3`   | cubic     | 10                               |
| `4`   | quartic   | 15                               |
| `5`   | quintic   | 21                               |

Fewer control points throw `InvalidArgumentsLength`. With more, the coefficients are fitted to all of them by least
squares.

The equations map result coordinates $(x, y)$ back to source coordinates $(u, v)$. For order `1`:

$$u = C_{0u} + C_{1u} \cdot x + C_{2u} \cdot y$$
$$v = C_{0v} + C_{1v} \cdot x + C_{2v} \cdot y$$

which is an affine distortion, with 3 constants per equation. Order `1.5` adds an $x \cdot y$ term (4 constants):
it is the same as the [BilinearReverse](/guide/distortions/bilinear) distortion with the same control points. Order
`2` adds $x^2$ and $y^2$ (6 constants), and each further order $n$ adds the $n + 1$ terms of degree $n$.

More control points than the minimum give a smoother, more reliable fit. The fit is only good inside the area
covered by the control points; outside it, high-order polynomials can bend wildly.

The returned `distortion` is a `Polynomial` instance; its `coeffs` are `[order, terms, ...u coefficients, ...v
coefficients]`.

## Output viewport

Polynomial has no best-fit viewport, as in ImageMagick: `viewport: "bestFit"` gives an image of the source size. Use
a [custom viewport](/guide/cheatsheet#custom-output-viewport) to see more of the result.

## Resampling

Works with [EWA](/guide/cheatsheet#ewa) and [interpolated](/guide/cheatsheet#interpolated-color-lookup) resampling.
The EWA ellipse follows the partial derivatives of the polynomial at every pixel.

## Differences from ImageMagick

None known: Lens matches ImageMagick's output on the [compare suite](/guide/what-is-lens#fidelity-to-imagemagick).

---

## Links

- [Polynomial distortion](https://imagemagick.org/Usage/distorts/#polynomial) at ImageMagick docs.
