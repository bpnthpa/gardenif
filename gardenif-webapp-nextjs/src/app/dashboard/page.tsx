'use client'

import Header from "@/components/Header";
import { useEffect, useState } from "react";
import { authorizeUser, getUsernameFromId } from "@/actions";
import { useRouter } from "next/navigation";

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
        }

        const getUsernameResult = await getUsernameFromId(authResult.data.payload);
        if (!getUsernameResult.success) {
            alert('Could not find you, sign in again!');
            router.push('/signout');
        }
        else {
            setUsername(getUsernameResult.data);
        }
    }


    useEffect(() => {
        checkIfAuthorized();
    });


    return (
        <>
            <div>
                <Header isSignedIn={isAuthorized} username={username} />
                Welcome {userId}!
            </div>
        </>
    )
}