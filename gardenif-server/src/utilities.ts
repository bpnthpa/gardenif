import validator from "validator";
import { IParameterToVerify } from "./interfaces/utilities";

export function verifyParameter(param: IParameterToVerify): boolean {
    let value = param.value;
    let as = param.as;

    if (value === undefined || value === null) return false;

    value = value + ''; //coerce to string

    if (validator.isEmpty(value)) return false;

    let result = true;

    value = value.toLocaleLowerCase();
    switch (as.toLocaleLowerCase()) {
        case "string":
            break;
        case "number":
        case "timestamp":
            result = validator.isNumeric(value);
            break;
        case "uuid":
            result = validator.isUUID(value);
            break;
        default:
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

