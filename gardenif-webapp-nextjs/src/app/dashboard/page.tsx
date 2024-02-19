'use client'

import Header from "@/components/Header";
import { ChangeEvent, Suspense, useEffect, useState } from "react";
import { addDevice, authorizeUser, getUserDevicesFromUserId, getUsernameFromId, removeDevice, renameDevice } from "@/actions";
import { useRouter } from "next/navigation";
import Footer from "@/components/Footer";
import { PATTERNS } from "@/utils/declarations";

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
    const [newDevicename, setNewDevicename] = useState('');
    const [message, setMessage] = useState<string>();
    const [messageTimeout, setMessageTimeout] = useState<number>();


    const [isEditing, setIsEditing] = useState('');
    const [editedname, setEditedname] = useState('');
    function editDeviceHandler(event: React.MouseEvent<HTMLButtonElement, MouseEvent>): void {
        event.preventDefault();
        const indexString = event.currentTarget.value;
        setIsEditing(indexString);
        setEditedname(devices![parseInt(indexString)].name);
    }
    function editDeviceOnNameClickHandler(event: React.MouseEvent<HTMLTableDataCellElement, MouseEvent>): void {
        event.preventDefault();
        const indexString = event.currentTarget.value;
        setIsEditing(indexString);
        setEditedname(devices![parseInt(indexString)].name);
    }
    function editednameChangeHandler(event: ChangeEvent<HTMLInputElement>): void {
        event.preventDefault();
        setEditedname(event.target.value);
    }
    async function renameSaveHandler(event: React.MouseEvent<HTMLButtonElement, MouseEvent>): Promise<void> {
        event.preventDefault();
        const deviceId = event.currentTarget.value;
        const result = await renameDevice(deviceId, editedname, userId);
        if (!result.success) {
            setTimedOutMessage(result.message);
        }
        else {
            setIsEditing('');
            setEditedname('');
            setMessage('');
            await fetchDeviceList();
        }
    }
    function renameCancelHandler(event: React.MouseEvent<HTMLButtonElement, MouseEvent>): void {
        event.preventDefault();
        setIsEditing('');
        setEditedname('');
        setMessage('');
    }





    async function authorizeAndFetchUserId() {

        const authResult = await authorizeUser();
        if (!authResult.success) {
            alert('Not authorized, sign in again!');
            router.push('/signin');
        }
        else {
            setIsAuthorized(true);
            setUserId(authResult.data.payload);
        }
    }


    async function fetchUsername() {
        if (isAuthorized) {
            const getUsernameResult = await getUsernameFromId(userId);
            if (!getUsernameResult.success) {
                alert('Could not find you, sign in again!');
                router.push('/signout');
            }
            else {
                setUsername(getUsernameResult.data);
            }
        }
    }

    async function fetchDeviceList() {
        if (isAuthorized) {
            const getDevicesResult = await getUserDevicesFromUserId(userId);
            if (getDevicesResult.data.length) {
                setDevices(getDevicesResult.data);
            }
        }
    }

    useEffect(() => {
        authorizeAndFetchUserId();
    }, []);

    useEffect(() => {
        fetchUsername();
        fetchDeviceList();
    }, [isAuthorized])



    function newDeviceNameChangeHandler(event: ChangeEvent<HTMLInputElement>): void {
        event.preventDefault();
        setNewDevicename(event.target.value);
    }


    function setTimedOutMessage(message: string | undefined) {
        if (messageTimeout) clearTimeout(messageTimeout);
        setMessage(message);
        setMessageTimeout(window.setTimeout(() => { setMessage('') }, 2000));
    }

    async function addNewDeviceHandler(event: React.MouseEvent<HTMLButtonElement, MouseEvent>): Promise<void> {
        event.preventDefault();
        const result = await addDevice(newDevicename, userId);
        if (!result.success) {
            setTimedOutMessage(result.message);
        }
        else {
            setMessage('');
            await fetchDeviceList();
        }
    }

    async function removeDeviceHandler(event: React.MouseEvent<HTMLButtonElement, MouseEvent>): Promise<void> {
        event.preventDefault();
        const deviceId = event.currentTarget.value;
        const result = await removeDevice(deviceId, userId);
        if (!result.success) {
            setTimedOutMessage(result.message);
        }
        else {
            setMessage('');
            await fetchDeviceList();
        }
    }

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
                                        (device, index) => {
                                            return (
                                                <>
                                                    <tr>
                                                        {
                                                            isEditing === index.toString() ?
                                                                <>
                                                                    <td>{device.id}</td>
                                                                    <td><input value={editedname} onChange={editednameChangeHandler} ></input></td>
                                                                    <td>
                                                                        <button value={device.id} className="border rounded p-1" onClick={renameSaveHandler}>Save</button>
                                                                        <button className="border rounded p-1" onClick={renameCancelHandler}>Cancel</button>
                                                                    </td>
                                                                </>
                                                                :
                                                                <>
                                                                    <td>{device.id}</td>
                                                                    <td><button value={index} onClick={editDeviceHandler}>{device.name}</button></td>
                                                                    <td>
                                                                        <button value={device.id} className="border rounded p-1" onClick={removeDeviceHandler}>Delete</button>
                                                                    </td>
                                                                </>

                                                        }
                                                    </tr>
                                                </>
                                            )
                                        }
                                    )
                                }
                                <tr>
                                    <td>
                                        <input disabled className="border-none" />
                                    </td>
                                    <td>
                                        <input className="border-none" placeholder="New device name" pattern={PATTERNS.devicename.regex} onChange={newDeviceNameChangeHandler} value={newDevicename} required />
                                    </td>
                                    <td>
                                        <button className="border rounded p-1" onClick={addNewDeviceHandler}>Add</button>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                        <p aria-live="polite" className="italic text-red-500 text-center">{message}</p>
                    </div>
                </>
                <Footer />
            </div >
        </>
    )
}