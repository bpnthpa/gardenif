import { randomBytes } from "crypto";
import { JwtPayload } from "jsonwebtoken";
import validator from "validator";
import { SECRETS } from "./secrets";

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
};

export const CRYPTO = {
    hash: {
        saltRounds: 10
    }
};


export enum ValidationDatatype {
    USERNAME,
    EMAIL,
    PASSWORD,
    INVITECODE,
    DEVICENAME,
    ID,
    NUMBER,
    INTEGER
}


export interface IValidationResult {
    success: boolean,
    message?: string,
    data?: unknown
}

export function createValidationResult(success: boolean, message?: string, data?: unknown): IValidationResult {
    return { success, message, data };
}

export interface IUserTokenPayload extends JwtPayload {
    userId: number
}

export interface IDeviceTokenPayload extends IUserTokenPayload {
    deviceId: number;
}



export function validateData(data: unknown, type: ValidationDatatype) {
    try {
        if (!data) {
            return createValidationResult(false, "empty data");
        }
        data = data + "";
        if (typeof data !== "string") {
            return createValidationResult(false, "could not coerce to string");
        }

        switch (type) {
            case ValidationDatatype.USERNAME:
                if (!RegExp(PATTERNS.username.regex).test(data))
                    return createValidationResult(false, "invalid username");
                break;
            case ValidationDatatype.EMAIL:
                if (!validator.isEmail(data))
                    return createValidationResult(false, "invalid email");
                break;
            case ValidationDatatype.PASSWORD:
                if (!RegExp(PATTERNS.password.regex).test(data))
                    return createValidationResult(false, "invalid password");
                break;
            case ValidationDatatype.INVITECODE:
                if (data !== (SECRETS.INVITE_CODE || randomBytes(10).toString())) {
                    return createValidationResult(false, "invalid invite code");
                }
                break;
            case ValidationDatatype.DEVICENAME:
                if (!RegExp(PATTERNS.devicename.regex).test(data))
                    return createValidationResult(false, "invalid device name");
                break;
            case ValidationDatatype.ID:
                if (!validator.isInt(data))
                    return createValidationResult(false, "invalid id");
                break;
            case ValidationDatatype.NUMBER:
                if (!validator.isNumeric(data))
                    return createValidationResult(false, "not a number");
                break;
            case ValidationDatatype.INTEGER:
                if (!validator.isInt(data))
                    return createValidationResult(false, "not an integer");
                break;
            default:
                break;
        }

        return createValidationResult(true, "data valid");
    }
    catch (e) {
        return createValidationResult(false, "validateData: unexpected error");
    }
}


export function validateDataMultiple(args: [data: unknown, type: ValidationDatatype][]) {
    try {
        for (const arg of args) {
            const validationResult = validateData(...arg);
            if (!validationResult.success) {
                validationResult.data = arg[1];
                return validationResult;
            }
        }
        return createValidationResult(true, "all data valid");
    }
    catch (e) {
        return createValidationResult(false, "validateDataMultiple: unexpected error");
    }
}
