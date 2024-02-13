import validator from "validator";
import { User } from "./database";
import { redirect } from "next/navigation";
import { InferAttributes, InferCreationAttributes, Model } from "sequelize";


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

export async function actionSigninUser(formData: FormData) {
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

        bcrypt.compare(p)


    }
    catch (e) {
        return createActionResult(false, "signIn: something went wrong");
    }

    redirect('/dashboard');
}
