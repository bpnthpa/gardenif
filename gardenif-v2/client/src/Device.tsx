import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom"
import Footer from "./Footer";
import Header from "./Header";
import { actionGetUser, parsedCookie } from "./utils";
import { IUserData } from "../../server/src/commonInterfaces";

export default function Device() {

    const params = useParams();
    const navigate = useNavigate();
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
    const [lastMessageTime, setLastMessageTime] = useState(0);

    async function getUser() {
        const getUserResult = await actionGetUser();
        if (!getUserResult.success) {
            alert('Not authorized, sign in again!');
            navigate('/signin');
        }
        else {
            const data = getUserResult.data as IUserData;
            setIsAuthorized(true);
            //setUserId(data.id);
            setUsername(data.username);
        }
    }

    function connect() {
        //const wsPath = "ws://" + window.location.hostname + ":4080" + "/ws/";
        const wsPath = "ws://" + window.location.hostname + "/ws/";

        console.log("connecting ws to " + wsPath);
        const ws = new WebSocket(wsPath);
        //console.log(deviceId + ' ' + accessToken);

        ws.onopen = () => {
            setConnectionState("opened");
            ws.send(`user;auth;${parsedCookie().accessToken};${deviceId}`);
            //console.log(`user;${ accessToken }_monitor_${ deviceId } `)
        }

        ws.onclose = () => {
            setConnectionState("closed");
            setTimeout(connect, 2000);
        }

        ws.onerror = () => {
            setConnectionState("error");
        }

        ws.onmessage = (e) => {
            /**
             * Expected websocket message format:
             * user_<deviceId>_monitor_<accessToken>
             * otherwise error message and connection closed
             */
            setLastMessage(e.data.toString());
            setLastMessageTime(Date.now());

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

    useEffect(() => {
        getUser();
    }, []);

    useEffect(() => {
        if (isAuthorized) connect();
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
                            <div className={`rounded-xl  p-4 m-4 flex flex-col justify-self-center items-center + ${deviceSensorData.pump ? 'bg-green-400' : 'bg-red-400'} `} >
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
                            <div className="text text-right">Last sensor data recieved at: {new Date(deviceSensorData.unixtime * 1000).toLocaleString()}</div>
                            <div className="text text-right text-xs">{`Connection state: ${connectionState} `}</div>
                            <div className="text text-right text-xs"> Last message:{' '} {lastMessage}</div>
                            <div className="text text-right text-xs">Recieved at: {new Date(lastMessageTime).toLocaleString()}</div>
                        </div>
                    </div>
                </div>

                <Footer />
            </div >
        </>
    )
}
