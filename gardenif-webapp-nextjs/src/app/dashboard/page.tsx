'use client'

import Header from "@/components/Header";
import Dashboard from "./Dashboard";
import Footer from "@/components/Footer";
import { useEffect, useState } from "react";
import { authorizeUser } from "@/actions";
import { useRouter } from "next/navigation";

export default function DashboardPage() {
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
            <Header isSignedIn={isAuthorized} />
            <Dashboard userId={isAuthorized.toString()} />
            <Footer />
        </>
    )
}