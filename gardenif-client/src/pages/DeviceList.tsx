import { ChangeEvent, FormEvent, useState } from "react";
import { IDeviceInfo } from "../interfaces";

interface IDeviceListProps {
    devices: IDeviceInfo[],
    removeDevice: (id: string) => void,
    renameDevice: (deviceId: string, devicename: string) => void,
}

export default function DeviceList(props: IDeviceListProps) {
    const devices = props.devices;
    const removeDevice = props.removeDevice;
    const renameDevice = props.renameDevice;

    const [renameStates, setRenameStates] = useState({
        enabled: false,
        deviceIdToRename: '',
        newDeviceName: ''
    });


    function handleNewNameChange(event: ChangeEvent<HTMLInputElement>): void {
        event.preventDefault();
        setRenameStates({
            enabled: renameStates.enabled,
            deviceIdToRename: renameStates.deviceIdToRename,
            newDeviceName: event.target.value
        });
    }

    function handleRenameFormSubmit(event: FormEvent<HTMLFormElement>): void {
        event.preventDefault();
        renameDevice(renameStates.deviceIdToRename, renameStates.newDeviceName);
        setRenameStates({enabled:false, deviceIdToRename:'', newDeviceName:''});
    }


    return (
        <>
            <dialog open={renameStates.enabled}>
                <form method="dialog" onSubmit={handleRenameFormSubmit}>
                    <label>
                        Device id:
                        <input
                            type="text"
                            required
                            disabled
                            placeholder="Device id to rename"
                            value={renameStates.deviceIdToRename}
                        />
                    </label>
                    <label>
                        New Name:
                        <input
                            type="text"
                            required
                            autoFocus
                            placeholder="Enter new name"
                            pattern="^[A-Za-z][A-Za-z0-9_]{0,29}$"
                            value={renameStates.newDeviceName}
                            onChange={handleNewNameChange}
                        />
                    </label>
                    <button type="submit">Rename</button>
                    <button onClick={() => setRenameStates({ enabled: false, deviceIdToRename: '', newDeviceName: '' })}>Cancel</button>
                </form>
            </dialog>
            <ol>
                {
                    devices.map(device => {
                        return (
                            <li>
                                Name: {device.deviceName} id: {device.deviceId}
                                <button onClick={() => removeDevice(device.deviceId)}>remove</button>
                                <button onClick={() => { setRenameStates({ enabled: true, deviceIdToRename: device.deviceId, newDeviceName: '' }) }}>rename</button>
                            </li>
                        )
                    })
                }
            </ol >
        </>
    )
}
