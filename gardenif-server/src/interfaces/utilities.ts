export interface IParameterToVerify {
    value: any,
    as: string
}

export function createParameterToVerify(value: any, as: string): IParameterToVerify {
    return { value: value, as: as };
}
