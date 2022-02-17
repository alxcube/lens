import {CLEAR_VALIDATION_ERRORS} from "../../../store/modules/playground";
import {mapMutations} from "vuex";

export default {
    methods: {
        ...mapMutations('playground', {
            clearValidationErrors: CLEAR_VALIDATION_ERRORS,
        })
    }
}