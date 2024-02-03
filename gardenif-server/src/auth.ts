import jwt, { JsonWebTokenError } from "jsonwebtoken";
import { randomBytes } from "crypto";

import dotenv from "dotenv";
import { IAuthorizationResult, IDecodedAccessToken, IJwtPayload, ITokenVerificationResult, createAuthorizationResult, createTokenVerificationResult } from "./interfaces/auth";
import { verifyParameter } from "./utilities";
import { createParameterToVerify } from "./interfaces/utilities";
import { verifyUniqueValueExistsInColumnOfTable } from "./database";
import { UserModel } from "./interfaces/database";
dotenv.config();

export function decodeAccessToken(token: string): ITokenVerificationResult {
    let decodedAccessToken;
    try {
        decodedAccessToken = jwt.verify(token, process.env.JWT_SECRET || randomBytes(10).toString());
    }
    catch (err) {
        return createTokenVerificationResult(false, "verify access token failed with " + (err as JsonWebTokenError).message);
    }
    return createTokenVerificationResult(true, "decoded successfully", decodedAccessToken);
}

export function generateAccessToken(payload: IJwtPayload): string {
    return jwt.sign(payload, process.env.JWT_SECRET || randomBytes(10).toString(), { expiresIn: process.env.JWT_EXPIRY || 0 });
}

export function generateDeviceAccessToken(payload: IJwtPayload): string {
    return jwt.sign(payload, process.env.JWT_SECRET || randomBytes(10).toString());
}


export async function authorizeUsingAccessToken(accessToken: any): Promise<IAuthorizationResult> {
    if (!verifyParameter(createParameterToVerify(accessToken, "string"))) {
        return createAuthorizationResult(false, "invalid parameter. Login again!");
    }

    //decode token
    const accessTokenVerificationResult = decodeAccessToken(accessToken);
    if (!accessTokenVerificationResult.success) {
        return createAuthorizationResult(false, accessTokenVerificationResult.message + " : Login again!");
    }

    //verify payload in the decoded token
    const userId = (accessTokenVerificationResult.decodedAccessToken as IDecodedAccessToken).id;
    /*if (!verifyParameter(createParameterToVerify(userId, "uuid"))) {
        return createAuthorizationResult(false, "invalid payload. Login again!");
    }*/

    /*//retrieve user
    const userExistsVerification = await verifyUniqueValueExistsInColumnOfTable(userId, "id", "users");
    if (userExistsVerification.error || !userExistsVerification.success || !userExistsVerification.result) {
        return createAuthorizationResult(false, "user retreive error");
    }*/

    return createAuthorizationResult(true, "accessToken Valid", userId);
}