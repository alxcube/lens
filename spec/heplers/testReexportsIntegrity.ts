type MembersType = {
    constants?: {[key: string]: string},
    classes?: string[],
    functions?: string[],
    enums?: string[]
};

export function testReexportsIntegrity(mdl: object, members: MembersType): void {
    const describedMembers: string[] = [];

    if (members.constants !== undefined) {
        Object.entries(members.constants)
            .forEach(([constantName, constantType]) => {
                describedMembers.push(constantName);

                it(`Should reexport constant '${constantName}' of type '${constantType}'`, () => {
                    if (constantType === 'array') {
                        // @ts-ignore
                        expect(Array.isArray(mdl[constantName])).toBeTrue();
                    } else {
                        // @ts-ignore
                        expect(typeof mdl[constantName]).toBe(constantType);
                    }
                });
            });
    }

    if (members.classes !== undefined) {
        members.classes.forEach(className => {
            describedMembers.push(className);

            it (`Should reexport ${className} class`, () => {
                // @ts-ignore
                expect(typeof mdl[className]).toBe('function');
            });
        });
    }

    if (members.functions !== undefined) {
        members.functions.forEach(functionName => {
            describedMembers.push(functionName);

            it (`Should reexport ${functionName}() function`, () => {
                // @ts-ignore
                expect(typeof mdl[functionName]).toBe('function');
            });
        });
    }

    if (members.enums !== undefined) {
        members.enums.forEach(enumName => {
            describedMembers.push(enumName);

            it (`Should reexport ${enumName} enum`, () => {
                // @ts-ignore
                expect(typeof mdl[enumName]).toBe('object');
                // @ts-ignore
                expect(mdl[enumName]).not.toBeNull();
            });
        });
    }

    Object.keys(mdl).forEach(key => {
        if (!describedMembers.includes(key)) {
            it(`Shouldn't reexport undescribed member: ${key}`, () => {
                expect(key).toBe('described');
            });
        }
    });
}