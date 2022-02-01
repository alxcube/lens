export default function expectToBeColor(actual: any, quantumRange: number = 255): void {
    expect(Array.isArray(actual)).toBeTrue();
    expect(actual.length).toBe(4);
    // @ts-ignore
    actual.forEach(channel => expect(typeof channel).toBe('number'));
    // @ts-ignore
    actual.forEach(channel => expect(channel).toBeGreaterThanOrEqual(0));
    // @ts-ignore
    actual.forEach(channel => expect(channel).toBeLessThanOrEqual(quantumRange));
}