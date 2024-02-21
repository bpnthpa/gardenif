import { JwtPayload } from "jsonwebtoken"

export const PATTERNS = {
    username: {
        regex: "^[A-Za-z][A-Za-z0-9_]{7,19}$",
        title: "8 to 20 characters, starting with letter, can contain _",
    },
    password: {
        regex: "(?=.*\\d)(?=.*[a-z])(?=.*[A-Z]).{8,}",
        title: "Must contain at least one  number and one uppercase and lowercase letter, and at least 8 or more characters"
    },
    devicename: {
        regex: "^[A-Za-z][A-Za-z0-9_]{0,19}$",
        title: "1 to 20 characters, starting with letter, can contain _",
    }
}

export const CRYPTO = {
    hash: {
        saltRounds: 10
    }
}






export enum ValidationDatatype {
    USERNAME,
    EMAIL,
    PASSWORD,
    INVITECODE,
    DEVICENAME,
    ID
}


export interface IValidationResult {
    success: boolean,
    message?: string,
    data?: any
}

export function createValidationResult(success: boolean, message?: string, data?: any): IValidationResult {
    return { success, message, data }
}

export interface IServerActionResult {
    success: boolean,
    message?: string,
    data?: any
}

export function createServerActionResult(success: boolean, message?: string, data?: any): IServerActionResult {
    return { success, message, data }
}



export interface IDeviceTokenPayload extends JwtPayload {
    payload: {
        id: string,
        userId: string
    }
}
