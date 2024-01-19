import { JwtPayload } from "jsonwebtoken";

//type IDecodedAccessToken = string | JwtPayload;
export interface IDecodedAccessToken extends JwtPayload {
    id: string,
}

export interface ITokenVerificationResult {
    success: boolean,
    message: string,
    decodedAccessToken?: string | JwtPayload | IDecodedAccessToken
}

export function createTokenVerificationResult(success: boolean, message: string, decodedAccessToken?: string | JwtPayload | IDecodedAccessToken) {
    return { success, message, decodedAccessToken } as ITokenVerificationResult;
}

export interface IJwtPayload {
    id: string
}

export function createJwtPayload(id: string): IJwtPayload {
    return { id }
}