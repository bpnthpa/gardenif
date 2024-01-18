import { IVerificationResult } from "./utilities";

type IDecodedAccessToken = any;
/*export interface IDecodedAccessToken {
    id: string,
}*/

export interface ITokenVerificationResult extends IVerificationResult {
    decodedAccessToken?: IDecodedAccessToken
}

export function createTokenVerificationResult(result: boolean, message: string, decodedAccessToken?: IDecodedAccessToken) {
    return { result, message, decodedAccessToken } as ITokenVerificationResult;
}

