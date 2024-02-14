'use client'

import { signUpUser, } from "@/app/actions";
import { PATTERNS } from "@/utils/declarations";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ChangeEvent, FormEvent, useState } from "react";

export default function SignUpBox() {

    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [message, setMessage] = useState('');

    function handleUsernameChange(event: ChangeEvent<HTMLInputElement>): void {
        event.preventDefault();
        setUsername(event.target.value);
    }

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
        const result = await signUpUser(username, email, password);
        if (!result.success) {
            setMessage(result.message!);
        }
        else {
            setMessage('Sign up successful !');
        }
    }

    return (
        <>
            <h2>
                Sign up your account
            </h2>
            <form
                onSubmit={handleSubmit}
            >
                <label>
                    Username:
                    <input
                        type="text"
                        value={username}
                        onChange={handleUsernameChange}
                        placeholder="Enter your username"
                        required
                        pattern={PATTERNS.username.regex} title={PATTERNS.username.title}
                    />
                </label>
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
                        pattern={PATTERNS.password.regex} title={PATTERNS.password.title}
                    />
                </label>
                <p aria-live="polite">{message}</p>
                <button
                    type="submit"
                >
                    Sign up
                </button>
            </form>
            Already Registered?{' '}
            <Link
                href="/signin"
            >
                Sign in
            </Link>
        </>
    )
}