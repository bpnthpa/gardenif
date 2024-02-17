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


    if (isAuthorized) {
        router.push('/dashboard');
    }
    else {
        router.push('/signup');
    }

    return (
        <>
            <main className="flex flex-col h-screen justify-between item  ">
                <Header isSignedIn={false} />
                <SignUpBox />
                <Footer />
            </main>
        </>
    )
} 