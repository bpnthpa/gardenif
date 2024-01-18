export interface IParameterToVerify {
    value: any,
    as: string
}

export function createParameterToVerify(value: any, as: string): IParameterToVerify {
    return { value: value, as: as };
}

export interface IParameterVerificationResult {
    result: boolean,
    message: string
}

export function createParameterVerificationResult(result: boolean, message: string): IParameterVerificationResult {
    return { result, message } as IParameterVerificationResult;
}

export interface IVerificationResult {
    result: boolean,
    message: string,
    rows?: Object[]
}

export function createVerificationResult(result: boolean, message: string, rows?: Object[]): IVerificationResult {
    return { result, message, rows } as IVerificationResult;
}


export function testAndSetWhen<T>(test: boolean, toSet: T, setAs: T, when: boolean) {
    if (test === when) toSet = setAs;
}

export function testAndSetWhenFalse<T>(test: boolean, toSet: T, setAs: T) {
    testAndSetWhen(test, toSet, setAs, false);
}