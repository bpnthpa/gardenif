'use client'

import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import { actionAuthorizeUser, actionSigninUser } from "@/actions";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function SignInPage() {
    const router = useRouter();
    const [isAuthorized, setIsAuthorized] = useState(false);

    async function getUserAuthStatus() {
        const authResult = await actionAuthorizeUser();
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

        const result = await actionSigninUser(email, password);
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

                <div className="flex flex-row justify-center text-xl">
                    <div className="flex flex-col justify-between items-center bg-white rounded-3xl p-4">
                        <div className="text-xl font-extrabold pb-8">
                            Sign in to your account
                        </div>
                        <form className=""
                            onSubmit={handleSubmit}
                        >
                            <input
                                type="email"
                                value={email}
                                onChange={handleEmailChange}
                                placeholder="Email address"
                                required
                            />
                            <input
                                type="password"
                                value={password}
                                onChange={handlePasswordChange}
                                placeholder="Password"
                                required
                            />
                            <div aria-live="polite" className="text text-red-500 italic text-center">{message}</div>
                            <button className="" type="submit">Sign in</button>
                        </form>
                        <div>
                            Not Registered?{' '}
                            <Link className="text-green-300 hover:text-green-400 active:text-green-500"
                                href="/signup"
                            >
                                Sign up
                            </Link>
                        </div>
                    </div>
                </div>

                <Footer />
            </div>
        </>
    )
}