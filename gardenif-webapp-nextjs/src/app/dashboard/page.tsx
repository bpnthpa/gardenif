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
    const [userId, setUserId] = useState('');

    async function checkIfAuthorized() {
        const authResult = await authorizeUser();
        if (!authResult.success) {
            alert('Not authorized, sign in again!');
            router.push('/signin');
        }
        else{
            setIsAuthorized(true);
            setUserId(authResult.data.payload);
        }
    }

    useEffect(() => {
        checkIfAuthorized();
    });


    return (
        <>
            <div>
                <Header isSignedIn={isAuthorized} />
                Welcome {userId}!
            </div>
        </>
    )
}