'use client'

import Header from "@/components/Header";
import Dashboard from "./Dashboard";
import Footer from "@/components/Footer";
import { useEffect, useState } from "react";
import { authorizeUser } from "@/actions";
import { redirect } from "next/navigation";

export default function DashboardPage() {
    const [isSignedIn, setIsSignedIn] = useState(false);
    const [userId, setUserId] = useState('');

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
    }, []);

    return (
        <>
            <Header isSignedIn={isSignedIn} />
            <Dashboard userId={userId} />
            <Footer />
        </>
    )
}