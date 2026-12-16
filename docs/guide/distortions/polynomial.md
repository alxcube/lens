# Polynomial distortion

The 'Polynomial' distortion also maps pairs of control points, but uses a standard polynomial equation.
This means one extra argument is needed before the control points are given:

```ts
const args = [order, u1, v1, x1, y1, /* ..., */ uN, vN, xN, yN];
```

The `order` argument is an integer from `1` to `5`, though a special value of `1.5` can also be used. Other values throw
`InvalidArgument`.
This defines the 'order' or complexity of the 2-dimensional mathematical equation (using both `x` and `y`), that will
be applied.

For example an order `1` polynomial will fit an equation of the form:

$$X_d = C_{2x} \cdot X_s + C_{1x} \cdot Y_s + C_{0x},$$
$$Y_d = C_{2y} \cdot X_s + C_{1y} \cdot Y_s + C_{0y}$$

Which if you compare with the equation used for [Affine Projection](/guide/distortions/affine#affine-distortion-using-affine-matrix)
you will see that it is the equivalent. As 3 constants is needed for each X and Y formula, you also need to provide
at least 3 X,Y coordinate pairs. Any more will cause the equation to be least-squares fitted to the coordinates given.

The next `order` or `1.5` is equivalent to a ['BilinearReverse'](/guide/distortions/bilinear)
(remember the equation is used to map destination coordinates to the source image).

$$X_d =	C_{3x} \cdot X_s \cdot Y_s + C_{2x} \cdot X_s + C_{1x} \cdot Y_s + C_{0x},$$
$$Y_d =	C_{3x} \cdot X_s \cdot Y_s + C_{2y} \cdot X_s + C_{1y} \cdot Y_s + C_{0y}$$

`Polynomial` with order `1.5` gives the same result as the [BilinearReverse](/guide/distortions/bilinear)
distortion with the same control points.

It needs a minimum of 4 coordinates. Basically this is exactly the same as the order `1` equations but with 1 extra term
added to the polynomial equations. That is, as each equation now has 4 terms per axis, with 4 constants, so you now need
at least 4 coordinate pairs, to allow Lens to determine those constants.

With an order `2` the polynomial equations is expanded further to become a full _quadratic-fit_, requiring a minimum of 6
coordinate pairs.

$$X_d =	C_{5x} \cdot X_s^2 + C_{4x} \cdot X_s \cdot Y_s + C_{3x} \cdot Y_s^2 + C_{2x} \cdot X_s + C_{1x} \cdot Y_s + C_{0x},$$
$$Y_d = C_{5y} \cdot X_s^2 + C_{4y} \cdot X_s \cdot Y_s + C_{3y} \cdot Y_s^2 + C_{2y} \cdot X_s + C_{1y} \cdot Y_s + C_{0y}$$

Basically this is exactly the same as the order `1` equations but with 3 extra terms (order 2 + 1) prepended to the
polynomial equations. that is as each equation now has 6 terms with 6 constants you now need at least 6 coordinates to
allow Lens to determine those constants.

Each successive order polynomial after this adds another `order + 1` terms to each of the pair of equations.
As such an order `3` _cubic-fit_ polynomial requires a minimum of 10 coordinate pairs to fully define, and an order `4`
_quintic-fit_ polynomial needs 15 coordinate pairs.

---

## Links

- [Polynomial Distortion](https://imagemagick.org/Usage/distorts/#polynomial) at ImageMagick docs.
