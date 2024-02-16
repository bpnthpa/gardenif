'use client'


import { authorizeUser, signOutUser } from "@/actions";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Link from "next/link";
import { useState, useEffect } from "react";



export default function Home() {
  const [isSignedin, setIsSignedin] = useState(false);
  const [userId, setUserId] = useState('');

  async function checkUserAuthorized() {
    const authResult = await authorizeUser();
    if (authResult.success) {
      setIsSignedin(authResult.success);
      setUserId(authResult.data.id);
    }
    else {
      setIsSignedin(false);
      setUserId('');
    }
  }

  useEffect(() => {
    checkUserAuthorized();
  }, [])

  return (
    <>
      <div className="flex flex-col h-screen justify-between bg-green-300">
        <Header isSignedIn={isSignedin}/>
        <div className="flex flex-col justify-between items-center">
          <p className="text-7xl text-center  p-2 m-2">A Garden Monitoring System</p>
          <Link className=" p-2 rounded bg-white " href={"/dashboard"}>Dashboard</Link>
        </div>
        <Footer />
      </div>
    </>
  )
} 