'use client'


import Header from "@/components/Header";
import SignInBox from "./SignInBox";
import Footer from "@/components/Footer";
import { useEffect, useState } from "react";
import { authorizeUser } from "@/actions";
import { useRouter } from "next/navigation";

export default function SignInPage() {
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
            <div className="flex flex-col h-screen justify-between item ">
                <Header isSignedIn={isSignedIn} />
                <SignInBox />
                <Footer />
            </div>
        </>
    )
}