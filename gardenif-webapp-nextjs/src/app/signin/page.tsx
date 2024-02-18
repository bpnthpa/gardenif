'use client'

import SignInBox from "./SignInBox";
import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import { authorizeUser, signinUser } from "@/actions";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function SignInPage() {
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
            //alert("Signed in successfully!");
            router.push('/dashboard');
        }
    }

    return (
        <>
            <div className="flex flex-col h-screen justify-between">
                <Header isSignedIn={false} username={""} />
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
                                <p aria-live="polite" className="text text-red-500 italic text-center">{message}</p>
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
                <Footer />
            </div>
        </>
    )
}