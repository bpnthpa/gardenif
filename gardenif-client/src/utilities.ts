import { ICookie } from "./interfaces";

export function stringToKeyValuePair(s: string, firstSeperator: string, secondSeperator: string): ICookie{
    return Object.fromEntries(s.split(firstSeperator).map(keqv => keqv.trim().split("=")));
}