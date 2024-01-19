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

export interface IJwtPayload {
    id: string
}

export function createJwtPayload(id: string): IJwtPayload {
    return { id: id }
}