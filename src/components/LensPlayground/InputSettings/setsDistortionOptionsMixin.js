import {SET_DISTORTION_OPTIONS} from "../../../store/modules/playground";
import {mapState, mapMutations} from "vuex";

export default {
    computed: {
        ...mapState('playground', [
            'distortionOptions'
        ])
    },

    methods: {
        ...mapMutations('playground', {
            setDistortionOptions: SET_DISTORTION_OPTIONS
        })
    }
};