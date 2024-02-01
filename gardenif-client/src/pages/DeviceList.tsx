import { useNavigate } from "react-router-dom";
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
                                <button id={device.deviceId} onClick={() => removeDevice(device.deviceId)}>-</button>

                            </li>
                        )
                    })
                }
            </ol >
        </>
    )
}