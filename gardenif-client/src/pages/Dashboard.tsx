import { stringToKeyValuePair } from "../utilities"

export default function Dashboard() {
    const cookie = stringToKeyValuePair(document.cookie, ";", "=");

    return (
        <>
            <h1>Welcome</h1>
        </>
    )
}