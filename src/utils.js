import {kebabCase} from "lodash";

export function arraysEqual(arr1, arr2) {
    if (arr1.length !== arr2.length) {
        return false;
    }

    for (let i = 0; i < arr1.length; i++) {
        if (arr1[i] !== arr2[i]) {
            return false;
        }
    }

    return true;
}

export function simpleProxy(prop) {
    const event = `update:${kebabCase(prop)}`;
    return {
        get() {
            return this[prop];
        },

        set(val) {
            this.$emit(event, val);
        }
    }
}

export function readImageFile(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(file);
    });
}