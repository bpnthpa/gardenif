'use client'

import Header from "@/components/Header";
import SignUpBox from "./SignUpBox";
import Footer from "@/components/Footer";
import { authorizeUser, signUpUser } from "@/actions";
import { useRouter } from "next/navigation";
import { useState, useEffect, ChangeEvent, FormEvent } from "react";
import Link from "next/link";
import { PATTERNS } from "@/utils/declarations";

export default function SignUpPage() {
    const router = useRouter();
    const [isAuthorized, setIsAuthorized] = useState(false);

    async function getUserAuthStatus() {
        const authResult = await authorizeUser();
        if (authResult.success) {
            alert('you are already signed in.')
            router.push('/dashboard');
        }
    }

    useEffect(() => {
        getUserAuthStatus();
    }, []);


    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [message, setMessage] = useState('');
    const [inviteCode, setInviteCode] = useState('');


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

    function handleInviteCodeChange(event: ChangeEvent<HTMLInputElement>): void {
        event.preventDefault();
        setInviteCode(event.target.value);
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
        event.preventDefault();
        const result = await signUpUser(username, email, password, confirmPassword, inviteCode);
        if (!result.success) {
            setMessage(result.message!);
        }
        else {
            setMessage('Sign up successful !');
            router.push('/signin');
        }
    }

    return (
        <>
            <div className="flex flex-col h-screen justify-center items-center">
                <Link className="text text-4xl font-extrabold p-4" href={"/"}>Gardenif</Link>
                <>
                    <div className="flex flex-row justify-center">
                        <div className="flex flex-col justify-between items-center bg-white p-2 rounded-xl">
                            <p className="font-extrabold">
                                Sign up your account
                            </p>
                            <form className=""
                                onSubmit={handleSubmit}
                            >
                                <input className=""
                                    type="text"
                                    value={username}
                                    onChange={handleUsernameChange}
                                    placeholder="Username"
                                    required
                                    pattern={PATTERNS.username.regex} title={PATTERNS.username.title}
                                />
                                <input className=""
                                    type="email"
                                    value={email}
                                    onChange={handleEmailChange}
                                    placeholder="Email"
                                    required
                                />
                                <input className=""
                                    type="password"
                                    value={password}
                                    onChange={handlePasswordChange}
                                    placeholder="Password"
                                    required
                                    pattern={PATTERNS.password.regex} title={PATTERNS.password.title}
                                />
                                <input className=""
                                    type="password"
                                    value={confirmPassword}
                                    onChange={handleConfirmPasswordChange}
                                    placeholder="Confirm password"
                                    required
                                    pattern={`^${password}$`} title={"Password does not match"}
                                />
                                <input className=""
                                    type="password"
                                    value={inviteCode}
                                    onChange={handleInviteCodeChange}
                                    placeholder="Invite Code"
                                    required

                                />
                                <p aria-live="polite" className="text text-red-500 italic text-center">{message}</p>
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
            </div>
        </>
    )
}