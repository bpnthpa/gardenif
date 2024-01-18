export interface IParameterToVerify {
    value: any,
    as: string
}

export function createParameterToVerify(value: any, as: string): IParameterToVerify {
    return { value: value, as: as };
}



export interface IVerificationResult {
    result: boolean,
    message: string,
    rows?: Object[]
}

export function createVerificationResult(result: boolean, message: string, rows?: Object[]): IVerificationResult {
    return { result, message, rows } as IVerificationResult;
}



