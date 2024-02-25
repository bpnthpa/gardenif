'use client'

import { actionMonitorDevice } from "@/actions";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function DevicePage({ params }: { params: { id: string } }) {

    const router = useRouter();
    const deviceId = params.id;
    const [isAuthorized, setIsAuthorized] = useState<boolean>(false);
    const [connectionState, setConnectionState] = useState('');
    const [deviceSensorData, setDeviceSensorData] = useState({
        unixtime: 0,
        pump: 0,
        soilMoisture: 0,
        waterLevel: 0,
        temperature: 0,
        relativeHumidity: 0
    });
    const [lastMessage, setLastMessage] = useState('');

    function connect() {
        const ws = new WebSocket(process.env.NEXT_PUBLIC_WS_PATH || '');
        //console.log(deviceId + ' ' + accessToken);

        ws.onopen = (e) => {
            setConnectionState("opened");
            const accessToken = stringToKeyValuePair(document.cookie, ';', '=').accessToken;
            ws.send(`user;auth;${accessToken}`);
            ws.send('monitor;' + deviceId);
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
            setLastMessage(e.data.toString());
            const msgParts: string[] = e.data.toString().split(";");
            console.log(msgParts);
            const type: string = msgParts[0];
            if (type === "sensorData") {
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

    async function authorizeUserAndCheckDeviceBelongs() {
        const authResult = await actionMonitorDevice(deviceId);
        if (!authResult.success) {
            alert('Not authorized!');
            router.push('/dashboard');
        }
        else {
            setIsAuthorized(true);
            connect();
        }
    }


    useEffect(() => {
        authorizeUserAndCheckDeviceBelongs();
    }, []);


    return (
        <>
            <Header isSignedIn={isAuthorized} username={""} />
            <p>{`Connection state : ${connectionState}`}</p>
            <p>Sensor Data:
                <p>unixtime:{' '} {new Date(deviceSensorData.unixtime * 1000).toLocaleString()}</p>
                <p> pump: {' '}{deviceSensorData.pump}</p>
                <p> soilMoisture:{' '} {deviceSensorData.soilMoisture}</p>
                <p> waterLevel:{' '} {deviceSensorData.waterLevel}</p>
                <p> temperature:{' '} {deviceSensorData.temperature}</p>
                <p> relativeHumidity:{' '} {deviceSensorData.relativeHumidity}</p>
                <p> lastMessage:{' '} {lastMessage}</p>
            </p>
            <Footer />
        </>
    )
}

function stringToKeyValuePair(s: string, firstSeperator: string, secondSeperator: string) {
    return Object.fromEntries(s.split(firstSeperator).map(keqv => keqv.trim().split("=")));
}