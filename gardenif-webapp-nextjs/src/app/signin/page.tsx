'use client'


import Header from "@/components/Header";
import SignInBox from "./SignInBox";
import Footer from "@/components/Footer";
import { useEffect, useState } from "react";
import { authorizeUser } from "@/actions";
import { useRouter } from "next/navigation";

export default function SignInPage() {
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
    else{
        router.push('/signin');
    }


    return (
        <>
            <div className="flex flex-col h-screen justify-between item ">
                <Header isSignedIn={isAuthorized} />
                <SignInBox />
                <Footer />
            </div>
        </>
    )
}