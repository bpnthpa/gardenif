
'use client'

import { actionSignOutUser } from "@/actions"
import { useEffect } from "react"

export default function SignOutPage() {
    async function signOutHandler() {
        await actionSignOutUser();
    }
    useEffect(() => {
        signOutHandler();
    }, []);


    return (
        <>
        </>
    )
}