'use client'

import Header from "@/components/Header";
import { useEffect, useState } from "react";
import { authorizeUser, getUserDevicesFromUserId, getUsernameFromId } from "@/actions";
import { useRouter } from "next/navigation";
import Footer from "@/components/Footer";

export default function DashboardPage() {
    const router = useRouter();
    const [isAuthorized, setIsAuthorized] = useState(false);
    const [userId, setUserId] = useState('');
    const [username, setUsername] = useState('');
    const [devices, setDevices] = useState([]);


    async function getUserData() {

        const authResult = await authorizeUser();
        if (!authResult.success) {
            alert('Not authorized, sign in again!');
            router.push('/signin');
        }
        else {
            const userId = authResult.data.payload;
            setIsAuthorized(true);
            setUserId(userId);
            const getUsernameResult = await getUsernameFromId(userId);
            if (!getUsernameResult.success) {
                alert('Could not find you, sign in again!');
                router.push('/signout');
            }
            else {
                setUsername(getUsernameResult.data);
            }

            const getDevicesResult = await getUserDevicesFromUserId(userId);
            setDevices(getDevicesResult.data);
        }

    }


    useEffect(() => {
        getUserData();
    }, []);


    return (
        <>
            <div className="flex flex-col h-screen justify-between">
                <Header isSignedIn={isAuthorized} username={username} />
                <>
                    <div className="flex flex-col h-screen">
                        <p className="text font-bold text-2xl text-center">Dashboard</p>
                        <p className="text font-bold text">Your Devices:</p>
                        <div className="flex flex-col">
                            <table className="table table-auto">
                                <thead><th>S.N.</th><th>Id</th><th>Name</th><th>Action</th></thead>
                                <tbody>
                                    <tr><td>1</td><td>1</td><td>name</td></tr>
                                </tbody>

                            </table>
                        </div>
                    </div>
                </>
                <Footer />
            </div>
        </>
    )
}