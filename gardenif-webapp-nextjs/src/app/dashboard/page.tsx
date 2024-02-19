'use client'

import Header from "@/components/Header";
import { useEffect, useState } from "react";
import { authorizeUser, getUsernameFromId } from "@/actions";
import { useRouter } from "next/navigation";
import Footer from "@/components/Footer";

export default function DashboardPage() {
    const router = useRouter();
    const [isAuthorized, setIsAuthorized] = useState(false);
    const [userId, setUserId] = useState('');
    const [username, setUsername] = useState('');


    async function checkIfAuthorized() {

        const authResult = await authorizeUser();
        if (!authResult.success) {
            alert('Not authorized, sign in again!');
            router.push('/signin');
        }
        else {
            setIsAuthorized(true);
            setUserId(authResult.data.payload);
            const getUsernameResult = await getUsernameFromId(authResult.data.payload);
            if (!getUsernameResult.success) {
                alert('Could not find you, sign in again!');
                router.push('/signout');
            }
            else {
                setUsername(getUsernameResult.data);
            }
        }
    }


    useEffect(() => {
        checkIfAuthorized();
    });


    return (
        <>
            <div className="flex flex-col h-screen justify-between">
                <Header isSignedIn={isAuthorized} username={username} />
                <>
                    <div className="flex flex-col h-screen items-center text font-bold text-2xl">
                        <p className="">Dashboard</p>
                    </div>
                </>
                <Footer />
            </div>
        </>
    )
}