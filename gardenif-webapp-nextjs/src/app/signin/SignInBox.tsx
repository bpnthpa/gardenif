'use client'

import { signinUser } from "@/app/actions";
import Link from "next/link";
import { ChangeEvent, FormEvent, useState } from "react";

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
        else {
            setMessage("Signed in successfully!");
        }
    }

    return (
        <>
            <div className="flex flex-1 flex-col justify-center items-center gap-y-2 ">
                <h2 className="text-center font-extrabold">
                    Sign in to your account
                </h2>
                <form className="flex flex-col space-y-2"
                    onSubmit={handleSubmit}
                >
                    <input className="border rounded"
                        type="email"
                        value={email}
                        onChange={handleEmailChange}
                        placeholder="Email address"
                        required
                    />
                    <input className="border rounded"
                        type="password"
                        value={password}
                        onChange={handlePasswordChange}
                        placeholder="Password"
                        required
                    />
                    <p aria-live="polite">{message}</p>
                    <button className="bg bg-green-300"
                        type="submit"
                    >
                        Sign in
                    </button>
                </form>
                <div className="flex flex-row">
                    <p>
                        Not Registered?{' '}
                        <Link className="text text-green-300 "
                            href="/signup"
                        >
                            Sign up
                        </Link>
                    </p>
                </div>
            </div>
        </>
    )
}