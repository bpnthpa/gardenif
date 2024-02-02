import { ChangeEvent, FormEvent, useState } from "react";
import { IDeviceInfo } from "../interfaces";
import { Link } from "react-router-dom";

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

    const [removeDeviceStates, setRemoveDeviceStates] = useState({
        enabled: false,
        id: '',
        name: ''
    })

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
        setRenameStates({ enabled: false, deviceIdToRename: '', newDeviceName: '' });
    }
    function handleRemoveFormSubmit(event: FormEvent<HTMLFormElement>): void {
        event.preventDefault();
        removeDevice(removeDeviceStates.id);
        setRemoveDeviceStates({ enabled: false, id: '', name: '' });
    }

    function handleMonitorButtonClick(event: React.MouseEvent<HTMLButtonElement, MouseEvent>): void {
        event.preventDefault();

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
            <dialog open={removeDeviceStates.enabled}>
                <form method="dialog" onSubmit={handleRemoveFormSubmit}>
                    <p>Confirm remove device?</p>
                    <label>
                        id:
                        <input
                            type="text"
                            required
                            disabled
                            placeholder="Device id to remove"
                            value={removeDeviceStates.id}
                        />
                    </label>
                    <label>
                        name:
                        <input
                            type="text"
                            required
                            disabled
                            placeholder="Device name to remove"
                            value={removeDeviceStates.name}
                        />
                    </label>
                    <button type="submit">Remove</button>
                    <button type="button" onClick={() => setRemoveDeviceStates({ enabled: false, id: '', name: '' })}>Cancel</button>
                </form>
            </dialog>
            <ol>
                {
                    devices.map(device => {
                        return (
                            <li>
                                Name: {device.deviceName} id: {device.deviceId}
                                <button onClick={() => setRemoveDeviceStates({ enabled: true, id: device.deviceId, name: device.deviceName })}>remove</button>
                                <button type="button" onClick={() => { setRenameStates({ enabled: true, deviceIdToRename: device.deviceId, newDeviceName: device.deviceName }) }}>rename</button>

                                <Link to="device/monitor" state={{ deviceId: device.deviceId }}>
                                    monitor
                                </Link>
                            </li>
                        )
                    })
                }
            </ol >
        </>
    )
}
