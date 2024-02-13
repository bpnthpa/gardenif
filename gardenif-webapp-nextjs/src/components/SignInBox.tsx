'use client'

import { signinUser } from "@/app/actions";
import Link from "next/link";
import { ChangeEvent, FormEvent, useState } from "react";

interface ISignInInfo {
    email: string,
    password: string
}

function createSignInInfo(email: string, password: string): ISignInInfo {
    return { email, password }
};

export default function SignInBox() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [message, setMessage] = useState('');


    function handleEmailChange(event: ChangeEvent<HTMLInputElement>): void {
        event.preventDefault();
        setEmail(event.target.value);
    }

    function handlePasswordChange(event: ChangeEvent<HTMLInputElement>): void {
        event.preventDefault();
        setPassword(event.target.value);
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
        event.preventDefault();
        const result = await signinUser(email, password);
        if (!result.success) {
            setMessage(result.message!);
        }
    }

    return (
        <>
            <h2>
                Sign in to your account
            </h2>
            <form
                onSubmit={handleSubmit}
            >
                <label>
                    Email:
                    <input
                        type="email"
                        value={email}
                        onChange={handleEmailChange}
                        placeholder="Enter your email"
                        required
                    />
                </label>
                <label>
                    Password:
                    <input
                        type="password"
                        value={password}
                        onChange={handlePasswordChange}
                        placeholder="Enter your password"
                        required
                        minLength={8}
                    />
                </label>
                <p aria-live="polite">{message}</p>
                <button
                    type="submit"
                >
                    Sign in
                </button>
            </form>
            Not Registered?{' '}
            <Link
                href="/signup"
            >
                Sign up
            </Link>
        </>
    )
}