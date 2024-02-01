import { useEffect, useState } from "react";
import Header from "./Header";
import { useNavigate } from "react-router-dom";
import { IDeviceInfo } from "../interfaces";

export default function Dashboard() {

    const [devices, setDevices] = useState(Array<IDeviceInfo>);
    const navigate = useNavigate();

    useEffect(
        () => {
            async function fetchDevices() {
                const res = await fetch(
                    'http://localhost:80/api/user/devices');
                if (!res.ok) {
                    if (res.status === 401) {
                        alert('Unauthorized. Login again!');
                        navigate('/signin');
                    }
                    else { alert(`Something went wrong! : ${(await res.json()).message}. Try again!`); }
                }
                else {
                    setDevices((await res.json()).devices);
                }
            }
            fetchDevices();
        },
        []
    );

    return (
        <>
            <Header />
            <h1>Dashboard</h1>
            <h2>Devices</h2>
            <ol>
                {
                    devices.map(device => {
                        return (
                            <li>Name: {device.deviceName} id: {device.deviceId}</li>
                        )
                    })
                }
            </ol >
        </>
    )
}