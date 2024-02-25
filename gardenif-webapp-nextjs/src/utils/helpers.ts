import validator from "validator";
import { PATTERNS } from "./definitions";
import { randomBytes } from "crypto";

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
    data?: any
}

export function createValidationResult(success: boolean, message?: string, data?: any): IValidationResult {
    return { success, message, data }
}



function validateData(data: any, type: ValidationDatatype) {
    try {
        data = data + '';
        if (!data)
            return createValidationResult(false, "empty data");

        switch (type) {
            case ValidationDatatype.USERNAME:
                if (!RegExp(PATTERNS.username.regex).test(data))
                    return createValidationResult(false, 'invalid username');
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
                if (data !== (process.env.INVITE_CODE || randomBytes(10).toString())) {
                    return createValidationResult(false, "invalid invite code");
                }
                break;
            case ValidationDatatype.DEVICENAME:
                if (!RegExp(PATTERNS.devicename.regex).test(data))
                    return createValidationResult(false, 'invalid device name');
                break;
            case ValidationDatatype.ID:
                if (!validator.isInt(data))
                    return createValidationResult(false, 'invalid id');
                break;
            case ValidationDatatype.NUMBER:
                if (!validator.isNumeric(data))
                    return createValidationResult(false, 'not a number');
                break;
            case ValidationDatatype.INTEGER:
                if (!validator.isInt(data))
                    return createValidationResult(false, 'not an integer');
                break;
            default:
                break;
        };
        return createValidationResult(true, "data valid");
    }
    catch (e) {
        return createValidationResult(false, "unexpected error");
    }
}

export async function validateDataMultiple(args: [data: any, type: ValidationDatatype][]) {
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
        return createValidationResult(false, "unexpected error");
    }
}
