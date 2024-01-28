import validator from "validator";
import { IParameterToVerify, createParameterToVerify } from "./interfaces/utilities";

export function verifyParameter(param: IParameterToVerify): boolean {
    let value = param.value;
    let as = param.as;

    if (value === undefined || value === null) return false;

    value = value + ''; //coerce to string

    if (validator.isEmpty(value)) return false;

    let result = true;

    value = value.toLocaleLowerCase();
    switch (as.toLocaleLowerCase()) {
        case "number":
        case "timestamp":
            result = validator.isNumeric(value);
            break;
        case "uuid":
        case "id":
            result = validator.isUUID(value);
            break;
        case "email":
            result = validator.isEmail(value);
            break;
        case "jwt":
        case "token":
            result = validator.isJWT(value);
            break;
        case "username":
            result = /^[A-Za-z][A-Za-z0-9_]{7,29}$/.test(value);
            break;
        case "devicename":
            result = /^[A-Za-z][A-Za-z0-9_]{0,29}$/.test(value);
            break;
        case "string":
		break;
        case "password":
		result = value.length >= 8
            break;
        default:
            result = false;
            break;
    }
    return result;
}

export function verifyParameters(values: IParameterToVerify[]) {
    let result = true;

    for (const v of values) {
        if (verifyParameter(v) === false) {
            result = false;
            break;
        }
    }
    return result;
}

