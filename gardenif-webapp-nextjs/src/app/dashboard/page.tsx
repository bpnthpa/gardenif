'use client'

import Header from "@/components/Header";
import { Suspense, useEffect, useState } from "react";
import { authorizeUser, getUserDevicesFromUserId, getUsernameFromId } from "@/actions";
import { useRouter } from "next/navigation";
import Footer from "@/components/Footer";

interface IDeviceData {
    id: number,
    name: string
}

export default function DashboardPage() {
    const router = useRouter();
    const [isAuthorized, setIsAuthorized] = useState(false);
    const [userId, setUserId] = useState('');
    const [username, setUsername] = useState('');
    const [devices, setDevices] = useState<IDeviceData[]>();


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
            if (getDevicesResult.data.length) {
                setDevices(getDevicesResult.data);
            }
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
                    <div className="flex flex-col h-screen border rounded-xl m-1">
                        <p className="text font-bold text-2xl text-center ">Dashboard</p>
                        <p className="text font-bold text">Your Devices:</p>

                        <table className="table table-auto">
                            <thead>
                                <th className="text-start">Id</th>
                                <th className="text-start">Name</th>
                                <th className="text-start">Action</th>
                            </thead>
                            <tbody>
                                {
                                    devices?.map(
                                        device => {
                                            return (
                                                <>
                                                    <tr>
                                                        <td>{device.id}</td>
                                                        <td>{device.name}</td>
                                                        <td>
                                                            <button className="border rounded p-1">Edit</button>
                                                            <button className="border rounded p-1">Delete</button>
                                                        </td>
                                                    </tr>
                                                </>
                                            )
                                        }
                                    )
                                }
                                <tr>
                                    <td>
                                        <input disabled />
                                    </td>
                                    <td>
                                        <input placeholder="New device name" />
                                    </td>
                                    <td>
                                        <button className="border rounded p-1">Add</button>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </>
                <Footer />
            </div >
        </>
    )
}