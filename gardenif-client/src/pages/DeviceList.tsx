import { IDeviceInfo } from "../interfaces";

interface IDeviceListProps {
    devices: IDeviceInfo[],
    removeDevice: (id: string) => void
}

export default function DeviceList(props: IDeviceListProps) {
    const devices = props.devices;

    const removeDevice = props.removeDevice;

    return (
        <>
            <ol>
                {
                    devices.map(device => {
                        return (
                            <li>
                                Name: {device.deviceName} id: {device.deviceId}
                                <button onClick={() => removeDevice(device.deviceId)}>remove</button>
                            </li>
                        )
                    })
                }
            </ol >
        </>
    )
}