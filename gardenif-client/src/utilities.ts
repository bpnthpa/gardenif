export function stringToKeyValuePair(s: string, firstSeperator: string, secondSeperator: string): Object {
    return Object.fromEntries(s.split(firstSeperator).map(keqv => keqv.trim().split("=")));
}