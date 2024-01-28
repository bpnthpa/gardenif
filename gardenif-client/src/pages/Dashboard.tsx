import { useEffect } from "react";
import { stringToKeyValuePair } from "../utilities"

export default function Dashboard() {
    const cookie = stringToKeyValuePair(document.cookie, ";", "=");

    useEffect(
        ()=> {
            
    }
    );

    return (
        <>
            <h1>Welcome</h1>
        </>
    )
}