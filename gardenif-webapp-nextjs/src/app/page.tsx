'use client'

import { authorizeUser } from "@/actions";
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
        <>
          <div className="flex justify-between">
            <Link href="/"><header className="text text-4xl p-4">Gardenif</header></Link>
            <div className="flex flex-row items-start">
              <>
                <button className="rounded p-1 m-1 bg-white hover:bg-slate-100 active:bg-slate-200" onClick={handleSignInButtonClick}> Sign In</button>
                <button className="rounded p-1 m-1 bg-white hover:bg-slate-100 active:bg-slate-200" onClick={handleSignUpButtonClick}> Sign Up</button>
              </>
            </div>
          </div>
        </>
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