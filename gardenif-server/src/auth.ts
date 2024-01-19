import jwt, { JsonWebTokenError } from "jsonwebtoken";
import { randomBytes } from "crypto";

import dotenv from "dotenv";
import { IJwtPayload, ITokenVerificationResult, createTokenVerificationResult } from "./interfaces/auth";
dotenv.config();

export function verifyAccessToken(token: string): ITokenVerificationResult {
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