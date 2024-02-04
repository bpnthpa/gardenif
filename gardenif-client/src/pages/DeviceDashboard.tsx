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
            `${process.env.REACT_APP_API_URL}/api/user/devices`);
        if (!res.ok) {
            if (res.status === 401) {
                alert('Unauthorized. Login again!');
                navigate('/signin');
            }
            else { alert(`Something went wrong! : ${(await res.json()).message}. Try refreshing page!`); }
        }
        else {
            setDevices((await res.json()).devices);
        }
    }

    useEffect(() => { fetchDevices(); },[]);

    async function handleSubmitAddDevice(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const body = {
            devicename: newDeviceName
        }
        const res = await fetch(
            `${process.env.REACT_APP_API_URL}/api/user/device/add`,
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
        
        setNewDeviceName('');

        return;
    }

    async function handleRemoveDevice(deviceId: string) {
        const body = {
            deviceId: deviceId
        }
        const res = await fetch(
            `${process.env.REACT_APP_API_URL}/api/user/device/remove`,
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

    async function handleRenameDevice(deviceId: string, devicename: string) {
        const body = {
            deviceId: deviceId,
            devicename: devicename
        }
        const res = await fetch(
            `${process.env.REACT_APP_API_URL}/api/user/device/rename`,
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

    function handleDeviceNameChange(event: ChangeEvent<HTMLInputElement>): void {
        event.preventDefault();
        setNewDeviceName(event.target.value);
    }

    return (
        <>
            <h2>Devices</h2>
            <DeviceList devices={devices} removeDevice={handleRemoveDevice} renameDevice={handleRenameDevice} />
            <form onSubmit={handleSubmitAddDevice}>
                <label>Name your new device:
                    <input
                        type="text"
                        placeholder=""
                        required
                        pattern="^[A-Za-z][A-Za-z0-9_]{0,29}$"
                        value={newDeviceName}
                        onChange={handleDeviceNameChange}></input>
                </label>
                <button>Add</button>
            </form>
        </>
    )
}
