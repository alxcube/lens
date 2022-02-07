import {FilterName} from "../../../src";

describe('FilterName enum', () => {
    it ('Should be enum of specified strings', () => {
        expect(FilterName.ROBIDOUX).toBe('robidoux');
        expect(FilterName.ROBIDOUX_SHARP).toBe('robidoux_sharp');
    });
});