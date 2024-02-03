import { useEffect, useState } from "react";
import { stringToKeyValuePair } from "../utilities";
import Header from "./Header";
import { useLocation } from "react-router-dom";


export default function DeviceMonitor() {

    const [connectionState, setConnectionState] = useState('');
    const [lastMessage, setLastMessage] = useState('');
    const [accessToken,] = useState(stringToKeyValuePair(document.cookie, ";", "=").accessToken)
    const [deviceId,] = useState(useLocation().state.deviceId);
    const [ws,] = useState(new WebSocket("ws://localhost:8080"));
    console.log(deviceId + ' ' + accessToken);

    ws.onopen = (e) => {
        setConnectionState("opened");
        ws.send(`user;${accessToken};monitor;${deviceId}`);
        //console.log(`user;${accessToken}_monitor_${deviceId}`)
    }

    ws.onclose = (e) => {
        setConnectionState("closed");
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
        const msgParts: string[] = e.data.toString().split("_");
        const from: string = msgParts[0];
        const id: string = msgParts[1];
        const type: string = msgParts[2];

    }


    return (
        <>
            <Header />
            <p>{`Connection state : ${connectionState}`}</p>
            <p>{`Last Message: ${lastMessage}`}</p>
        </>
    )
}