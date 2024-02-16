'use client'

import Header from "@/components/Header";
import SignUpBox from "./SignUpBox";
import Footer from "@/components/Footer";
import { authorizeUser } from "@/actions";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";

export default function SignUpPage() {

    const [isSignedIn, setIsSignedIn] = useState(false);
    const [userId, setUserId] = useState('');

    const router = useRouter();

    async function checkUserAuthorized() {
        const authResult = await authorizeUser();
        if (authResult.success) {
            console.log(authResult)
            setIsSignedIn(authResult.success);
            setUserId(authResult.data.payload);
        }
        else {
            setIsSignedIn(false);
            setUserId('');
        }
    }

    useEffect(() => {
        checkUserAuthorized();
        if (isSignedIn) {
            router.push('dashboard');
        }

    }, [isSignedIn])
    
    return (
        <>
            <main className="flex flex-col h-screen justify-between item  ">
                <Header isSignedIn={false} />
                <SignUpBox />
                <Footer />
            </main>
        </>
    )
}w