import { useNavigate } from "react-router-dom";
import Footer from "./Footer";
import Header from "./Header";
import { parsedCookie } from "./utils";
import { useEffect } from "react";

export default function Homepage() {
    const navigate = useNavigate();


    useEffect(() => {
        if (parsedCookie().accessToken) {
            navigate("/dashboard");
        }
    }, []);

    return (
        <>
            <div className="flex flex-col justify-between h-screen">
                <Header isSignedIn={false} username={""} />
                <div className="flex flex-col justify-center rounded-xl m-1">
                    <div className="text-7xl text-center  p-2 m-2">A Garden Monitoring System</div>
                    {/**
                <Link className=" p-2 rounded bg-white " href={"/dashboard"}>Dashboard</Link>
                */}
                </div>
                <>
                    <Footer />
                </>
            </div >
        </>
    )
}