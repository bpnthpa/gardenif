
'use client'

import { signOutUser } from "@/actions"
import { useEffect } from "react"

export default function SignOutPage() {
    async function signOutHandler() {
        await signOutUser();
    }
    useEffect(() => {
        signOutHandler();
    }, []);


    return (
        <>
        </>
    )
}