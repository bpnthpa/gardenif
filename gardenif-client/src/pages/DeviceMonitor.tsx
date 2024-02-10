import { useEffect, useState } from "react";
import { stringToKeyValuePair } from "../utilities";
import Header from "./Header";
import { useLocation } from "react-router-dom";

export default function DeviceMonitor() {

    const [connectionState, setConnectionState] = useState('');
    const [accessToken,] = useState(stringToKeyValuePair(document.cookie, ";", "=").accessToken)
    const [deviceId,] = useState(useLocation().state.deviceId);
    const [deviceSensorData, setDeviceSensorData] = useState({
        unixtime: 0,
        pump: 0,
        soilMoisture: 0,
        waterLevel: 0,
        temperature: 0,
        relativeHumidity: 0
    });

    function connect() {

        const ws = new WebSocket(`ws://${window.location.hostname}:${process.env.REACT_APP_WS_PORT ? ':'.concat(process.env.REACT_APP_WS_PORT) : ''}/ws/`);
        //console.log(deviceId + ' ' + accessToken);

        ws.onopen = (e) => {
            setConnectionState("opened");
            ws.send(`user;${accessToken};monitor;${deviceId}`);
            //console.log(`user;${accessToken}_monitor_${deviceId}`)
        }

        ws.onclose = (e) => {
            setConnectionState("closed");
            setTimeout(connect, 2000);
        }

        ws.onerror = (e) => {
            setConnectionState("error");
        }

        ws.onmessage = (e) => {
            /**
             * Expected websocket message format:
             * user_<deviceId>_monitor_<accessToken>
             * otherwise error message and connection closed
             */
            const msgParts: string[] = e.data.toString().split(";");
            const type: string = msgParts[0];
            if (type === "update") {
                const unixtime: number = parseInt(msgParts[1]);
                const pump: number = parseInt(msgParts[2]);
                const soilMoisture: number = parseFloat(msgParts[3]);
                const waterLevel: number = parseFloat(msgParts[4]);
                const temperature: number = parseFloat(msgParts[5]);
                const relativeHumidity: number = parseFloat(msgParts[6]);

                setDeviceSensorData(
                    {
                        unixtime: unixtime,
                        pump: pump,
                        soilMoisture: soilMoisture,
                        waterLevel: waterLevel,
                        temperature: temperature,
                        relativeHumidity: relativeHumidity
                    }
                );
            }
        }
    }

    useEffect(() => {
        connect();
    }, []);


    return (
        <>
            <Header />
            <p>{`Connection state : ${connectionState}`}</p>
            <p>Sensor Data:
                <p>unixtime:{' '} {new Date(deviceSensorData.unixtime * 1000).toLocaleString()}</p>
                <p> pump: {' '}{deviceSensorData.pump}</p>
                <p> soilMoisture:{' '} {deviceSensorData.soilMoisture}</p>
                <p> waterLevel:{' '} {deviceSensorData.waterLevel}</p>
                <p> temperature:{' '} {deviceSensorData.temperature}</p>
                <p> relativeHumidity:{' '} {deviceSensorData.relativeHumidity}</p>
            </p>
        </>
    )
}
