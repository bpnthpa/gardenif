'use client'

import Header from "@/components/Header";
import SignUpBox from "./SignUpBox";
import Footer from "@/components/Footer";
import { authorizeUser } from "@/actions";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";

export default function SignUpPage() {
    const router = useRouter();
    const [isAuthorized, setIsAuthorized] = useState(false);

    async function getUserAuthStatus() {
        const authResult = await authorizeUser();
        setIsAuthorized(authResult.success);
    }

    useEffect(() => {
        getUserAuthStatus();
    }, []);

    useEffect(() => {
        if (isAuthorized) {
            alert('Sign out first!')
            router.push('/dashboard');
        }
    }, [isAuthorized]);

    return (
        <>
            <div className="flex flex-col h-screen justify-center items-center">
                < div className="text text-4xl font-extrabold p-4">Gardenif</div>
                <SignUpBox />
            </div>
        </>
    )
}