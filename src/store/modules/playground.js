import {distort, Distortion, preloadHtmlImage} from "@alxcube/lens";
import {camelCase} from 'lodash';
import Vue from "vue";
import {readImageFile} from "../../utils";
import validateDistortArguments from "../../helpers/validateDistortArguments";

export const SET_SOURCE_IMAGE = 'setSourceImage';
export const SET_IS_READING_IMAGE_FILE = 'setIsReadingImageFile';
export const SET_IS_LOADING_IMAGE = 'setIsLoadingImage';
export const SET_DISTORTION = 'setDistortion';
export const SET_DISTORTION_ARGUMENTS = 'setDistortionArguments';
export const SET_DISTORTION_OPTIONS = 'setDistortionOptions';
export const SET_IS_PERFORMING_DISTORTION = 'setIsPerformingDistortion';
export const SET_DISTORTION_RESULT = 'setDistortionResult';
export const SET_IMAGE_POINT_SETTER_FN = 'setImagePointSetterFn';
export const SET_IMAGE_POINT = 'setImagePoint';
export const SET_VALIDATION_ERRORS = 'setValidationErrors';
export const CLEAR_VALIDATION_ERRORS = 'clearValidationErrors';

export const LOAD_IMAGE_FILE = 'loadImageFile';
export const LOAD_IMAGE = 'loadImage';
export const PERFORM_DISTORTION = 'performDistortion';

function makeSetter(prop) {
    return (state, val) => state[prop] = val;
}

function makeSetters(mutations) {
    return mutations.reduce((setters, mutation) => {
        const prop = camelCase(mutation.substr(3));
        setters[mutation] = makeSetter(prop);
        return setters;
    }, {});
}

export default {
    namespaced: true,

    state() {
        return {
            sourceImage: null,
            isReadingImageFile: false,
            isLoadingImage: false,
            distortion: null,
            distortionArguments: [],
            distortionOptions: {},
            isPerformingDistortion: false,
            distortionResult: null,
            imagePointSetterFn: null,
            validationErrors: null,
        };
    },

    getters: {
        isLoading: state => state.isReadingImageFile || state.isLoadingImage,
        isBusy: (state, getters) => getters.isLoading || state.isPerformingDistortion,
        distortedImage: state => state.distortionResult && state.distortionResult.image || null,
        distortionDuration: state => state.distortionResult && state.distortionResult.duration || null,
        distortionMapper: state => state.distortionResult && state.distortionResult.distortion || null,
        distortionViewport: state => state.distortionResult && state.distortionResult.viewport || null,
        isSettingImagePoint: state => !!state.imagePointSetterFn,
        getValidationErrors: state => path => state.validationErrors && path in state.validationErrors && state.validationErrors[path],
    },

    mutations: {
        ...makeSetters([
            SET_SOURCE_IMAGE,
            SET_IS_READING_IMAGE_FILE,
            SET_IS_LOADING_IMAGE,
            SET_DISTORTION_ARGUMENTS,
            SET_IS_PERFORMING_DISTORTION,
            SET_DISTORTION_RESULT,
            SET_IMAGE_POINT_SETTER_FN,
            SET_VALIDATION_ERRORS,
        ]),

        [SET_DISTORTION](state, distortion) {
            let newArguments = [];
            if (distortion === Distortion.AFFINE) {
                newArguments = new Array(4).fill(0);
            } else if (distortion === Distortion.PERSPECTIVE) {
                newArguments = new Array(16).fill(0);
            }
            state.distortionArguments = newArguments;
            state.distortion = distortion;
        },

        [SET_DISTORTION_OPTIONS](state, options) {
            Object.entries(options).forEach(([key, val]) => {
                if (val === undefined) {
                    Vue.delete(state.distortionOptions, key);
                } else {
                    Vue.set(state.distortionOptions, key, val);
                }
            });
        },

        [SET_IMAGE_POINT](state, {x, y}) {
            if (state.imagePointSetterFn) {
                state.imagePointSetterFn({x, y});
                state.imagePointSetterFn = null;
            }
        },

        [CLEAR_VALIDATION_ERRORS](state, path) {
            if (state.validationErrors) {
                if (!path) {
                    state.validationErrors = null;
                } else {
                    const errors = state.validationErrors;
                    if (path.indexOf('*') !== -1) {
                        let rx = new RegExp(path.replace('*', '\\d+').replace('.', '\\.'));
                        for (let key of Object.keys(errors)) {
                            if (rx.test(key)) {
                                Vue.delete(errors, key);
                            }
                        }
                    } else if (path in errors) {
                        Vue.delete(errors, path);
                    }
                }
            }
        },
    },

    actions: {
        [LOAD_IMAGE]({commit}, src) {
            commit(SET_IS_LOADING_IMAGE, true);
            commit(SET_SOURCE_IMAGE, null);
            return preloadHtmlImage(src)
                .then(img => commit(SET_SOURCE_IMAGE, img))
                .finally(() => commit(SET_IS_LOADING_IMAGE, false));
        },

        [LOAD_IMAGE_FILE]({commit, dispatch}, imageFile) {
            commit(SET_IS_READING_IMAGE_FILE, true);
            readImageFile(imageFile)
                .then(src => dispatch(LOAD_IMAGE, src))
                .finally(() => commit(SET_IS_READING_IMAGE_FILE, false));
        },

        [PERFORM_DISTORTION]({commit, state}) {
            commit(SET_DISTORTION_RESULT, null);
            commit(CLEAR_VALIDATION_ERRORS);

            const errors = validateDistortArguments(state.distortion, state.distortionArguments, state.distortionOptions);

            if (Object.keys(errors).length) {
                commit(SET_VALIDATION_ERRORS, errors);
                throw new Error('Invalid parameters.');
            }

            commit(SET_IS_PERFORMING_DISTORTION, true);
            return distort(
                state.sourceImage,
                state.distortion,
                state.distortionArguments,
                state.distortionOptions
            ).then(result => {
                /** @var {Canvas} image */
                const image = result.image;
                return image.getImageElement()
                    .then(img => {
                        commit(
                            SET_DISTORTION_RESULT,
                            {
                                image: img,
                                duration: result.duration,
                                distortion: result.distortion,
                                viewport: image.getViewport().clone()
                            }
                        );
                    });
            })
                .finally(() => commit(SET_IS_PERFORMING_DISTORTION, false));
        },
    }
};