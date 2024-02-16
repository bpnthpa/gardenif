import { authorizeUser } from "@/actions";
import { cookies } from "next/headers";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function Header() {

    const [isSignedin, setIsSignedin] = useState(false);
    const [userId, setUserId] = useState('');
    const [username, setUsername] = useState('');


    useEffect(() => {
        (async () => {
            const authResult = await authorizeUser();

        });
    })

    function handleSignInButtonClick(event: React.MouseEvent<HTMLButtonElement, MouseEvent>): void {
        event.preventDefault();

    }

    return (
        <>
            <div className="  flex justify-between">
                <Link href="/"><header className=" text text-4xl  p-4">Gardenif</header></Link>
                <div className="flex flex-row items-start">
                    <Link className=" rounded p-1 m-1  bg-white" href='/signin'> Sign In</Link>
                    <Link className=" rounded p-1 m-1  bg-white" href='/signup'> Sign Up</Link>
                </div>
            </div>
        </>
    )
}