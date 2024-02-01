import { useState, useEffect, FormEvent, ChangeEvent } from "react";
import { useNavigate } from "react-router-dom";
import { IDeviceInfo } from "../interfaces";
import DeviceList from "./DeviceList";

export default function DeviceDashboard() {
    const [devices, setDevices] = useState(Array<IDeviceInfo>);

    const [newDeviceName, setNewDeviceName] = useState("");

    const navigate = useNavigate();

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

    useEffect(() => { fetchDevices(); }, []);

    async function handleSubmitAddDevice(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const body = {
            devicename: newDeviceName
        }
        const res = await fetch(
            'http://localhost:80/api/user/device/add',
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(body)
            }
        );
        if (!res.ok) {
            if (res.status === 401) {
                alert('Unauthorized. Login again!');
                navigate('/signin');
            }
            else { alert(`Something went wrong! : ${(await res.json()).message}. Try again!`); }
        }
        else {
            await fetchDevices();
        }
        return;
    }

    async function handleRemoveDevice(deviceId: string) {
        const body = {
            deviceId: deviceId
        }
        const res = await fetch(
            'http://localhost:80/api/user/device/remove',
            {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(body)
            }
        );
        if (!res.ok) {
            if (res.status === 401) {
                alert('Unauthorized. Login again!');
                navigate('/signin');
            }
            else { alert(`Something went wrong! : ${(await res.json()).message}. Try again!`); }
        }
        else {
            await fetchDevices();
        }
        return;
    }

    function handleDeviceNameChange(event: ChangeEvent<HTMLInputElement>): void {
        event.preventDefault();
        setNewDeviceName(event.target.value);
    }

    return (
        <>
            <h2>Devices</h2>
            <DeviceList devices={devices} removeDevice={handleRemoveDevice} />
            <form onSubmit={handleSubmitAddDevice}>
                <label>New device name:
                    <input onChange={handleDeviceNameChange}></input>
                </label>
                <button>Add</button>
            </form>
        </>
    )
}