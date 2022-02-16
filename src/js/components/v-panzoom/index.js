import panzoom from 'panzoom';

export function getElementOffset(element) {
    let {top, left} = element.getBoundingClientRect();
    top     -= window.pageYOffset;
    left    -= window.pageXOffset;
    return {top, left};
}

export default {
    name: "VPanzoom",

    props:      {
        tag:        {
            type:       String,
            default:    'div'
        },

        beforeWheel:    Function,

        filterKey:      Function,

        zoomSpeed:      Number,

        pinchSpeed:     Number,

        maxZoom:        Number,

        minZoom:        Number,

        smoothScroll:   Boolean,

        bounds:         [Boolean, Object],

        autocenter:     Boolean,

        disabled:       Boolean,

        position:       {
            type:           Object,
            default() {
                return {x: 0, y: 0}
            }
        },

        scale:          {
            type: Number,
            default: 1
        }
    },

    data() {
        return {
            localPosition: {
                x: 0,
                y: 0
            },

            localScale: 1
        };
    },

    watch:  {
        disabled(disabled) {
            if (this.$_panzoom) {
                if (this.$_panzoom.isPaused() && !disabled) {
                    this.$_panzoom.resume();
                } else if (!this.$_panzoom.isPaused() && disabled) {
                    this.$_panzoom.pause();
                }
            }
        },

        position({x, y}) {
            if (x !== this.localPosition.x || y !== this.localPosition.y) {
                this.$_panzoom.moveTo(x, y);
            }
        },

        scale(scale) {
            if (scale !== this.localScale) {
                const newScale = scale / this.localScale;
                const {x, y, width, height} = this.$el.getBoundingClientRect();
                const {x: px, y: py} = this.$el.parentNode.getBoundingClientRect();
                const clientX = x - px + width / 2; //- window.pageXOffset;
                const clientY = y - py + height / 2; // - window.pageYOffset;
                this.$_panzoom.zoomTo(clientX, clientY, newScale);
            }
        }
    },

    mounted() {
        this.buildPanzoom();
    },

    beforeDestroy() {
        this.$_panzoom.dispose();
    },

    render(createElement) {
        return createElement(this.tag, this.$slots.default);
    },

    methods:    {
        buildPanzoom() {
            this.$_panzoom  = panzoom(this.$el, this.makeOptions());

            this.$_panzoom.on('transform', api => {
                let {x, y, scale}   = api.getTransform();

                this.localPosition = {x, y};
                this.localScale = scale;

                this.$emit('update:position', {x, y});
                this.$emit('update:scale', scale);
                this.$emit('transform', api);
            });

            this.$_panzoom.on('panstart', api => this.$emit('panstart', api));
            this.$_panzoom.on('panend', api => this.$emit('panend', api));
            this.$_panzoom.on('pan', api => this.$emit('pan', api));
            this.$_panzoom.on('zoom', api => this.$emit('zoom', api));
            this.$_panzoom.on('zoomend', api => this.$emit('zoomend', api));

            // if (this.position !== undefined && this.scale !== undefined) {
            //     this.$_panzoom.zoomAbs(this.position.x, this.position.y, this.scale);
            // }

            if (this.disabled) {
                this.$_panzoom.pause();
            }
        },

        makeOptions() {
            let {
                    beforeWheel,
                    filterKey,
                    zoomSpeed,
                    pinchSpeed,
                    maxZoom,
                    minZoom,
                    smoothScroll,
                    bounds,
                    autocenter
                }   = this;

            return {
                beforeWheel,
                filterKey,
                zoomSpeed,
                pinchSpeed,
                maxZoom,
                minZoom,
                smoothScroll,
                bounds,
                autocenter
            };
        }
    }
}