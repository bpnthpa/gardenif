import { useState } from "react";
import { stringToKeyValuePair } from "../utilities";
import Header from "./Header";

interface IDeviceMonitorProps {
    deviceId: string
}

export default function DeviceMonitor(props: IDeviceMonitorProps) {

    const [connectionState, setConnectionState] = useState('');
    const [lastMessage, setLastMessage] = useState('');

    const cookies = stringToKeyValuePair(document.cookie, ";", "=");

    const ws = new WebSocket("ws://localhost:8080");

    ws.onopen = (e) => {
        setConnectionState("opened");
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
        setLastMessage(e.data);
    }





    ws.send(`user_${props.deviceId}_monitor_${cookies.accessToken}`);

    return (
        <>
            <Header />
            <p>{`Connection state : ${connectionState}`}</p>
            <p>{`Last Message: ${lastMessage}`}</p>
        </>
    )
}