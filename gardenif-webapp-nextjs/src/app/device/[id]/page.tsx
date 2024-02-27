'use client'

import { actionGetUsername, actionMonitorDevice } from "@/actions";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function DevicePage({ params }: { params: { id: string } }) {

    const router = useRouter();
    const deviceId = params.id;
    const [isAuthorized, setIsAuthorized] = useState<boolean>(false);
    const [connectionState, setConnectionState] = useState('');
    const [username, setUsername] = useState('');
    const [deviceSensorData, setDeviceSensorData] = useState({
        unixtime: 0,
        pump: 0,
        soilMoisture: 0,
        waterLevel: 0,
        temperature: 0,
        relativeHumidity: 0
    });
    const [lastMessage, setLastMessage] = useState('');

    async function fetchUsername() {
        if (isAuthorized) {
            const getUsernameResult = await actionGetUsername();
            if (!getUsernameResult.success) {
                alert('Could not find you, sign in again!');
                router.push('/signout');
            }
            else {
                setUsername(getUsernameResult.data);
            }
        }
    }

    function connect() {
        const ws = new WebSocket(`ws://${window.location.hostname}:8080/ws/`);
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
            //console.log(msgParts);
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

    useEffect(() => {
        fetchUsername();
    }, [isAuthorized]);

    return (
        <>
            <div className="flex flex-col h-screen justify-between">

                <Header isSignedIn={isAuthorized} username={username} />
                <div className="flex flex-col rounded-xl m-1 items-center">

                    <div className="font-bold text-2xl text-center mb-8">Device</div>

                    <div className="rounded-xl p-1 m-1 flex flex-col bg-white">
                        <div className="text text-center font-bold text-xl">Sensor Data</div>
                        <div className="grid lg:grid-cols-3 md:grid-cols-2 sm:grid-cols-1">
                            <div className={` rounded-xl  p-4 m-4 flex flex-col justify-self-center items-center + ${deviceSensorData.pump ? 'bg-green-400' : 'bg-red-400'}`} >
                                <div className="text">Pump</div>
                                <div className="text text-8xl font-thin">{deviceSensorData.pump ? 'ON' : 'OFF'}</div>
                            </div>
                            <div className=" rounded-xl  p-4 m-4 flex flex-col justify-self-center items-center">
                                <div className="text">Soil Moisture</div>
                                <div className="text text-8xl font-thin">{deviceSensorData.soilMoisture.toFixed(2).padStart(5, '0')}%</div>
                            </div>
                            <div className=" rounded-xl  p-4 m-4 flex flex-col justify-self-center items-center">
                                <div className="text">Water Level</div>
                                <div className="text text-8xl font-thin">{deviceSensorData.waterLevel.toFixed(2).padStart(5, '0')}%</div>
                            </div>
                            <div className=" rounded-xl  p-4 m-4 flex flex-col justify-self-center items-center">
                                <div className="text">Temperature</div>
                                <div className="text text-8xl font-thin">{deviceSensorData.temperature.toFixed(2).padStart(5, '0')}&deg;c</div>
                            </div>
                            <div className=" rounded-xl  p-4 m-4 flex flex-col justify-self-center items-center">
                                <div className="text">Relative Humidity</div>
                                <div className="text text-8xl font-thin">{deviceSensorData.relativeHumidity.toFixed(2).padStart(5, '0')}%</div>
                            </div>
                        </div>
                        <div>
                            <div className="text text-right">{`Connection state : ${connectionState}`}</div>
                            <div className="text text-right text-xs"> Last message:{' '} {lastMessage}</div>
                            <div className="text text-right text-xs">{new Date(deviceSensorData.unixtime * 1000).toLocaleString()}</div>
                        </div>
                    </div>
                </div>
                <Footer />

            </div >
        </>
    )
}

function stringToKeyValuePair(s: string, firstSeperator: string, secondSeperator: string) {
    return Object.fromEntries(s.split(firstSeperator).map(keqv => keqv.trim().split("=")));
}