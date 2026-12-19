import { useState, useEffect } from "react";
import { actionSignOutUser } from "./utils";
import { useNavigate } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";

export default function SignOut() {
    const [message, setMessage] = useState("");
    const navigate = useNavigate();

    async function signOutHandler() {
        const result = await actionSignOutUser();
        if (!result.success) {
            setMessage(result.message);
        }
        else {
            navigate("/");
        }

    }
    useEffect(() => {
        signOutHandler();
    }, []);


    return (
        <>
            <Header isSignedIn={false} username={""} />
            {message}
            <Footer />
        </>
    )
}