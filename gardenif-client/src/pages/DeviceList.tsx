import { IDeviceInfo } from "../interfaces";

interface IDeviceListProps {
    devices: IDeviceInfo[]
}

export default function DeviceList(props: IDeviceListProps) {
    const devices = props.devices;
    return (
        <>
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