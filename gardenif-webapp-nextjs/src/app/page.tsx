'use client'

import { authorizeUser } from "@/actions";
import Header from "@/components/Header";
import Link from "next/link";
import { useRouter, } from "next/navigation";
import { useEffect, useState } from "react";




export default function Home() {
  const router = useRouter();

  useEffect(() => {
    authorizeUser().then(authResult => {
      if (authResult.success) {
        router.push('/dashboard');
      }
    });
  }, []);

  function handleSignInButtonClick(event: React.MouseEvent<HTMLButtonElement, MouseEvent>): void {
    event.preventDefault();
    router.push('/signin');
  }

  function handleSignUpButtonClick(event: React.MouseEvent<HTMLButtonElement, MouseEvent>): void {
    event.preventDefault();
    router.push('/signup');
  }

  return (
    <>
      <div className="flex flex-col justify-between h-screen">
        <Header isSignedIn={false} username={""}/>
        <div className="flex flex-col justify-between items-center">
          <p className="text-7xl text-center  p-2 m-2">A Garden Monitoring System</p>
          {/**
            <Link className=" p-2 rounded bg-white " href={"/dashboard"}>Dashboard</Link>
            */}
        </div>
        <>
          <div>
            {/*Footer*/}
          </div>
        </>
      </div >
    </>
  )
} 