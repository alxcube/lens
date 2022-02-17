import {Distortion} from "@alxcube/lens";

export default function validateDistortArguments(distortion, args, options = {}) {
    const errors = {};

    if (!distortion) {
        errors['distortion'] = ['Distortion is not selected.'];
    } else {
        validateDistortionArguments(distortion, args, errors);
    }

    validateOptions(options, distortion, args, errors);

    return errors;
}

/**
 *
 * @param {Distortion} distortion
 * @param {number[]} args
 * @param {object} errors
 */
function validateDistortionArguments(distortion, args, errors) {
    const argsErrors = [];

    if (!args.length) {
        argsErrors.push('Distortion arguments must be set.');
    } else {
        for (let i = 0; i < args.length; i++) {
            const arg = args[i];
            if (typeof arg !== 'number' || isNaN(arg)) {
                errors[`args.${i}`] = ['Not A Number'];
            }
        }

        switch (distortion) {
            case Distortion.AFFINE:
                if (args.length < 4) {
                    argsErrors.push('Affine distortion expects at least 1 control points mapping (4 arguments).');
                } else if (args.length % 4 !== 0) {
                    argsErrors.push('Affine distortion arguments number must be multiple of 4.')
                }
                break;
            case Distortion.AFFINE_PROJECTION:
                if (args.length !== 6) {
                    argsErrors.push('Affine Projection distortion expects exactly 6 arguments.');
                }
                break;
            case Distortion.PERSPECTIVE:
                if (args.length < 16) {
                    argsErrors.push('Perspective distorion expects at least 4 control points mappings (16 arguments).');
                } else if (args.length % 4 !== 0) {
                    argsErrors.push('Perspective distortion arguments number must be multiple of 4.')
                }
                break;
            case Distortion.PERSPECTIVE_PROJECTION:
                if (args.length !== 8) {
                    argsErrors.push('Perspective Projection distortion expects exactly 8 arguments.');
                }
                break;
            case Distortion.ARC:
                if (args.length > 2 && (typeof args[1] !== 'number' || isNaN(args[1]))) {
                    errors['args.1'] = ['Not A Number'];
                }
                break;
        }
    }

    if (argsErrors.length) {
        errors['args'] = argsErrors;
    }
}

/**
 *
 * @param {object} options
 * @param {Distortion} distortion
 * @param {number[]} args
 * @param {object} errors
 */
function validateOptions(options, distortion, args, errors) {
    if ('imageViewportOffset' in options) {
        for (let i in [0, 1]) {
            if (typeof options.imageViewportOffset[i] !== "number" || isNaN(options.imageViewportOffset[i])) {
                errors[`imageViewportOffset.${i}`] = ['Not A Number'];
            }
        }
    }

    if ('outputScaling' in options) {
        if (typeof options.outputScaling !== 'number' || isNaN(options.outputScaling)) {
            errors['outputScaling'] = ['Not A Number'];
        } else if (options.outputScaling < 1) {
            errors['outputScaling'] = ['Output Scaling must be >= 1.'];
        }
    }
}