'use server'

import validator from "validator";
import { User } from "./database";
import { redirect } from "next/navigation";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { randomBytes } from "crypto";

interface ISignInInfo {
    email: string,
    password: string
}

function createSignInInfo(email: string, password: string): ISignInInfo {
    return { email, password }
};

interface IValidationResult {
    success: boolean,
    message?: string,
    data?: any
}

function createValidationResult(success: boolean, message?: string, data?: any): IValidationResult {
    return { success, message, data }
}

type IActionResult = IValidationResult;

function createActionResult(success: boolean, message?: string, data?: any): IActionResult {
    return { success, message, data }
}

/*
export async function actionSigninUser(previousState: any, formData: FormData) {
    'use server'
    try {
        const email = formData.get('email')?.toString();
        const password = formData.get('password')?.toString();

        if (!email || !validator.isEmail(email))
            return createActionResult(false, "invalid email");
        if (!password || password.length < 8)
            return createActionResult(false, "invalid password");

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

        if (rows.length == 0) {
            return createActionResult(false, "No user found!")
        }

        const user = rows[0];
        const hashedPassword = user.password;

        if (! await bcrypt.compare(password, hashedPassword)) {
            return createActionResult(false, "wrong email or password. Try again!");
        }
        const accessToken = jwt.sign({ payload: user.id }, process.env.JWT_SECRET || randomBytes(10).toString(), { expiresIn: process.env.JWT_EXPIRY || 0 });
        cookies().set("accessToken", accessToken);


    }
    catch (e) {
        //console.error("err: ", e)
        return createActionResult(false, "signIn: something went wrong");
    }

    redirect('/dashboard');
}
*/

export async function signinUser(email: string, password: string) {
    try {

        if (!email || !validator.isEmail(email))
            return createActionResult(false, "invalid email");
        if (!password || password.length < 8)
            return createActionResult(false, "invalid password");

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

        if (rows.length == 0) {
            return createActionResult(false, "No user found!")
        }

        const user = rows[0];
        const hashedPassword = user.password;

        if (! await bcrypt.compare(password, hashedPassword)) {
            return createActionResult(false, "wrong email or password. Try again!");
        }
        const accessToken = jwt.sign({ payload: user.id }, process.env.JWT_SECRET || randomBytes(10).toString(), { expiresIn: process.env.JWT_EXPIRY || 0 });
        cookies().set("accessToken", accessToken, { sameSite: "strict" });

        return createActionResult(true);
    }
    catch (e) {
        //console.error("err: ", e)
        return createActionResult(false, "signIn: something went wrong");
    }
}