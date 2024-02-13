import Link from "next/link";
import validator from "validator";
import { User } from "@/app/database"
import { redirect } from "next/navigation";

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

export default function SignInBox() {
    return (
        <>
            <form action={actionSigninUser}>
                <label>Email:
                    <input name="email" type="email" required />
                </label>
                <label>password:
                    <input name="password" type="password" required />
                </label>
                <button type="submit">Sign in </button>
            </form>
            <text>Not registered? </text>
            <Link href={"/signup"} >Sign up</Link>
        </>
    )
}

async function actionSigninUser(formData: FormData) {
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
            return createActionResult(false, "could not normalize email");

        const user = await User.findAll({
            where: {
                email: normalizedEmail
            }
        });

        if (user.length > 1) {
            throw Error("multiple users found. Contact admin");
        }

        if (user.length == 0) {
            return createActionResult(false, "No user found!")
        }
    }
    catch (e) {
        return createActionResult(false, "signIn: something went wrong");
    }

    redirect('/dashboard');
}
