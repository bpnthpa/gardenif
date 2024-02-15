'use server'

import validator from "validator";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { randomBytes } from "crypto";
import { CRYPTO, PATTERNS } from "@/utils/declarations";
import { User } from "./database";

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







export async function signUpUser(username: string, email: string, password: string, confirmPassword: string) {
    try {

        if (!RegExp(PATTERNS.username.regex).test(username))
            return createActionResult(false, 'invalid username');

        if (!email || !validator.isEmail(email))
            return createActionResult(false, "invalid email");

        if (password != confirmPassword)
            return createActionResult(false, "passwords do not match");

        if (!RegExp(PATTERNS.password.regex).test(password))
            return createActionResult(false, "invalid password");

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



export async function signinUser(email: string, password: string) {
    try {
        if (!email || !validator.isEmail(email))
            return createActionResult(false, "invalid email");
        if (!RegExp(PATTERNS.password.regex).test(password))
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
}
