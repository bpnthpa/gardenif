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
            <div className="flex flex-row justify-center">
                <div className="flex flex-col justify-between items-center bg-white p-2 rounded-xl">
                    <p className="font-extrabold">
                        Sign up your account
                    </p>
                    <form className="flex flex-col p-4 gap-2"
                        onSubmit={handleSubmit}
                    >
                        <input className=" rounded invalid:bg-slate-100"
                            type="text"
                            value={username}
                            onChange={handleUsernameChange}
                            placeholder="Username"
                            required
                            pattern={PATTERNS.username.regex} title={PATTERNS.username.title}
                        />
                        <input className=" rounded invalid:bg-slate-100"
                            type="email"
                            value={email}
                            onChange={handleEmailChange}
                            placeholder="Email"
                            required
                        />
                        <input className=" rounded invalid:bg-slate-100"
                            type="password"
                            value={password}
                            onChange={handlePasswordChange}
                            placeholder="Password"
                            required
                            pattern={PATTERNS.password.regex} title={PATTERNS.password.title}
                        />
                        <input className=" rounded invalid:bg-slate-100"
                            type="password"
                            value={confirmPassword}
                            onChange={handleConfirmPasswordChange}
                            placeholder="Confirm password"
                            required
                            pattern={`^${password}$`} title={"Password does not match"}
                        />
                        <p aria-live="polite">{message}</p>
                        <button className="rounded bg-green-300 hover:bg-green-400 active:bg-green-500"
                            type="submit"
                        >
                            Sign up
                        </button>
                    </form>
                    <p>Already Registered?{' '}
                        <Link className="text text-green-300 hover:text-green-400 active:text-green-500"
                            href="/signin"
                        >
                            Sign in
                        </Link>
                    </p>
                </div>
            </div>
        </>
    )
}