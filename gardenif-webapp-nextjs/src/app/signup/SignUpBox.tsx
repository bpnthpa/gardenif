'use client'

import { signUpUser, } from "@/app/actions";
import { PATTERNS } from "@/utils/declarations";
import Link from "next/link";
import { ChangeEvent, FormEvent, useState } from "react";

export default function SignUpBox() {

    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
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

    function handleConfirmPasswordChange(event: ChangeEvent<HTMLInputElement>): void {
        event.preventDefault();
        setConfirmPassword(event.target.value);
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
        event.preventDefault();
        const result = await signUpUser(username, email, password, confirmPassword);
        if (!result.success) {
            setMessage(result.message!);
        }
        else {
            setMessage('Sign up successful !');
        }
    }

    return (
        <>
            <dialog open>
                <div className="flex border flex-col p-3 rounded-2xl gap-4">
                    <h2
                        className="text-center font-extrabold">
                        Sign up your account
                    </h2>
                    <form className="flex flex-col gap-2"
                        onSubmit={handleSubmit}
                    >
                        <input className="border rounded invalid:bg-slate-100"
                            type="text"
                            value={username}
                            onChange={handleUsernameChange}
                            placeholder="Username"
                            required
                            pattern={PATTERNS.username.regex} title={PATTERNS.username.title}
                        />
                        <input className="border rounded invalid:bg-slate-100"
                            type="email"
                            value={email}
                            onChange={handleEmailChange}
                            placeholder="Email"
                            required
                        />
                        <input className="border rounded invalid:bg-slate-100"
                            type="password"
                            value={password}
                            onChange={handlePasswordChange}
                            placeholder="Password"
                            required
                            pattern={PATTERNS.password.regex} title={PATTERNS.password.title}
                        />
                        <input className="border rounded invalid:bg-slate-100"
                            type="password"
                            value={confirmPassword}
                            onChange={handleConfirmPasswordChange}
                            placeholder="Confirm password"
                            required
                            pattern={`^${password}$`} title={"Password does not match"}
                        />
                        <p aria-live="polite">{message}</p>
                        <button className="rounded bg-green-300"
                            type="submit"
                        >
                            Sign up
                        </button>
                    </form>
                    <p>Already Registered?{' '}
                        <Link
                            className="text-green-300"
                            href="/signin"
                        >
                            Sign in
                        </Link>
                    </p>
                </div>
            </dialog>
        </>
    )
}