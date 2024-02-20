'use server'

import validator from "validator";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { randomBytes } from "crypto";
import { CRYPTO, PATTERNS } from "@/utils/declarations";
import { Device, User } from "./database";
import { redirect } from "next/navigation";



enum ValidationDatatype {
    USERNAME,
    EMAIL,
    PASSWORD,
    INVITECODE,
    DEVICENAME,
    ID
}


interface IValidationResult {
    success: boolean,
    message?: string,
    data?: any
}

function createValidationResult(success: boolean, message?: string, data?: any): IValidationResult {
    return { success, message, data }
}


interface IActionResult {
    success: boolean,
    message?: string,
    data?: any
}

function createActionResult(success: boolean, message?: string, data?: any): IActionResult {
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
            default:
                break;
        };
        return createActionResult(true, "data valid");
    }
    catch (e) {
        return createValidationResult(false, "unexpected error");
    }
}

function validateDataMultiple(args: [data: any, type: ValidationDatatype][]) {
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


export async function actionSignUpUser(username: string, email: string, password: string, confirmPassword: string, inviteCode: string) {
    try {
        const validationResult = validateDataMultiple(
            [
                [username, ValidationDatatype.USERNAME],
                [email, ValidationDatatype.EMAIL],
                [password, ValidationDatatype.PASSWORD],
                [inviteCode, ValidationDatatype.INVITECODE]
            ]
        );

        if (!validationResult.success) {
            return createActionResult(false, validationResult.message);// + ` at ${ValidationDatatype[validationResult.data]}`);
        }

        const normalizedEmail = validator.normalizeEmail(email);
        if (!normalizedEmail)
            return createActionResult(false, "invalid email: could not normalize");

        let rows = await User.findAll({
            where: {
                email: normalizedEmail
            }
        });


        if (rows.length > 1) {
            throw Error("multiple users found. Contact admin");
        }

        if (rows.length === 1) {
            return createActionResult(false, "email already registered");
        }

        const hashedPassword = await bcrypt.hash(password, CRYPTO.hash.saltRounds);

        const user = await User.create(
            {
                username: username,
                email: normalizedEmail,
                hashedPassword: hashedPassword
            }
        )

        //console.log(user);

        return createActionResult(true);
    }
    catch (e) {
        console.error("err: ", e)
        return createActionResult(false, "signup: something went wrong");
    }
}



export async function actionSigninUser(email: string, password: string) {
    try {
        const validationResult = validateDataMultiple(
            [
                [email, ValidationDatatype.EMAIL],
                [password, ValidationDatatype.PASSWORD],
            ]
        );

        if (!validationResult.success) {
            return createActionResult(false, validationResult.message);// + ` at ${ValidationDatatype[validationResult.data]}`);
        }

        const normalizedEmail = validator.normalizeEmail(email);
        if (!normalizedEmail)
            return createActionResult(false, "invalid email: could not normalize");

        const rows = await User.findAll({
            where: {
                email: normalizedEmail
            }
        });


        if (rows.length > 1) {
            throw Error("multiple users found. Contact admin");
        }

        if (rows.length === 0) {
            return createActionResult(false, "No user found!")
        }

        const user = rows[0];
        const hashedPassword = user.hashedPassword;

        if (! await bcrypt.compare(password, hashedPassword)) {
            return createActionResult(false, "wrong email or password. Try again!");
        }
        const accessToken = jwt.sign({ payload: user.id }, process.env.JWT_SECRET || randomBytes(10).toString(), { expiresIn: process.env.JWT_EXPIRY || 0 });
        cookies().set("accessToken", accessToken, { sameSite: "strict" });

        return createActionResult(true);
    }
    catch (e) {
        return createActionResult(false, "signIn: something went wrong");
    }


    //redirect('/dashboard');
}

export async function actionSignOutUser() {
    cookies().delete('accessToken');
    redirect('/');
}



export async function actionAuthorizeUser(): Promise<IServerActionResult> {
    try {
        const accessToken = cookies().get('accessToken')?.value;

        if (!accessToken) {
            cookies().delete('accessToken');
            return createActionResult(false, "token empty");
        }

        let decodedToken;
        try {
            decodedToken = jwt.verify(accessToken, process.env.JWT_SECRET || randomBytes(10).toString());
        }
        catch (e) {
            cookies().delete('accessToken');
            return createActionResult(false, "token verification failed");
        }

        return createActionResult(true, "token verified", decodedToken);
    }
    catch (e) {
        cookies().delete('accessToken');
        return createActionResult(false, "authorization failed: something went wrong!")
    }
}


interface IServerActionResult {
    success: boolean,
    message?: string,
    data?: any
}

function createServerActionResult(success: boolean, message?: string, data?: any): IServerActionResult {
    return { success, message, data }
}


export async function actionGetUsername(): Promise<IServerActionResult> {
    try {
        const authResult = await actionAuthorizeUser();
        if (!authResult.success)
            return authResult;
        const userId = authResult.data.payload;

        const rows = await User.findAll({
            where: {
                id: userId,
            }
        });

        if (rows.length > 1) {
            throw Error("multiple users found. Contact admin");
        }

        if (rows.length === 0) {
            return createServerActionResult(false, "No user found!")
        }

        const user = rows[0];
        return createServerActionResult(true, "user found", user.username);
    }
    catch (e) {
        return createServerActionResult(false, "Database error");
    }
}

export async function actionGetDevices(): Promise<IServerActionResult> {
    try {
        const authResult = await actionAuthorizeUser();
        if (!authResult.success)
            return authResult;
        const userId = authResult.data.payload;

        const validationResult = validateDataMultiple([
            [userId, ValidationDatatype.ID]
        ]);

        if (!validationResult.success)
            return createActionResult(false, validationResult.message);
        const devices = await Device.findAll({
            where: {
                userId: parseInt(userId),
            }
        });

        return createServerActionResult(true, "", devices.map(device => { return { id: device.id, name: device.name } }));
    }
    catch (e) {
        return createServerActionResult(false, "Database error");
    }
}

export async function actionAddDevice(name: string) {
    try {
        const authResult = await actionAuthorizeUser();
        if (!authResult.success)
            return authResult;
        const userId = authResult.data.payload;

        const validationResult = validateDataMultiple([
            [name, ValidationDatatype.DEVICENAME],
            [userId, ValidationDatatype.ID]
        ]);

        if (!validationResult.success)
            return createActionResult(false, validationResult.message);

        const device = await Device.create({
            name: name,
            userId: parseInt(userId),
        });

        return createActionResult(true, "Device added successfully!", { id: device.id, name: device.name });
    }
    catch (e) {
        return createActionResult(false, "something went wrong!");
    }
}

export async function actionRemoveDevice(deviceId: string) {
    try {
        const authResult = await actionAuthorizeUser();
        if (!authResult.success)
            return authResult;
        const userId = authResult.data.payload;

        const validationResult = validateDataMultiple([
            [deviceId, ValidationDatatype.ID],
            [userId, ValidationDatatype.ID]
        ]);

        if (!validationResult.success)
            return createActionResult(false, validationResult.message);

        const numDeleted = await Device.destroy({
            where: {
                id: deviceId,
                userId: parseInt(userId),
            }
        });

        return createActionResult(true, "Device removed successfully! Removed: " + numDeleted + " device" + ((numDeleted > 1) ? 's' : ''));
    }
    catch (e) {
        return createActionResult(false, "something went wrong!");
    }

}

export async function actionRenameDevice(deviceId: string, newname: string) {
    try {
        const authResult = await actionAuthorizeUser();
        if (!authResult.success)
            return authResult;
        const userId = authResult.data.payload;

        const validationResult = validateDataMultiple([
            [deviceId, ValidationDatatype.ID],
            [userId, ValidationDatatype.ID]
        ]);

        if (!validationResult.success)
            return createActionResult(false, validationResult.message);

        const numUpdated = await Device.update(
            { name: newname },
            {
                where: {
                    id: deviceId,
                    userId: userId,
                }
            }
        );

        return createActionResult(true, "Device renamed successfully! Renamed: " + numUpdated[0] + " device" + ((numUpdated[0] > 1) ? 's' : ''));
    }
    catch (e) {
        return createActionResult(false, "something went wrong!");
    }

}

