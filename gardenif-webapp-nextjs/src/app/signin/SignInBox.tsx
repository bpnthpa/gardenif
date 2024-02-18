'use client'

import { signinUser } from "@/actions";
import Link from "next/link";
import { redirect, useRouter } from "next/navigation";
import { ChangeEvent, FormEvent, useState } from "react";

export default function SignInBox() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [message, setMessage] = useState('');

    const router = useRouter();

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
            router.push('/dashboard');
        }
    }

    return (
        <>
            <div className="flex flex-row justify-center">
                <div className="flex flex-col justify-between items-center bg-white p-2 rounded-xl">
                    <p className="font-extrabold">
                        Sign in to your account
                    </p>
                    <form className=""
                        onSubmit={handleSubmit}
                    >
                        <input className=""
                            type="email"
                            value={email}
                            onChange={handleEmailChange}
                            placeholder="Email address"
                            required
                        />
                        <input className=""
                            type="password"
                            value={password}
                            onChange={handlePasswordChange}
                            placeholder="Password"
                            required
                        />
                        <p aria-live="polite" className="text-red">{message}</p>
                        <button className="rounded bg-green-300 hover:bg-green-400 active:bg-green-500"
                            type="submit"
                        >
                            Sign in
                        </button>
                    </form>
                    <p>
                        Not Registered?{' '}
                        <Link className="text text-green-300 hover:text-green-400 active:text-green-500"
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