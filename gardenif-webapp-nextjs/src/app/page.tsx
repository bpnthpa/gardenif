'use client'

import { authorizeUser } from "@/actions";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Link from "next/link";
import { useRouter, } from "next/navigation";
import { useEffect, useState } from "react";



export default function Home() {

  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(false);


  async function getUserAuthStatus() {
    setIsAuthorized((await authorizeUser()).success);
  }
  useEffect(() => {
    getUserAuthStatus();
  }, []);

  if (isAuthorized) {
    router.push('/dashboard');
  }

  return (
    <>
      <div className="flex flex-col h-screen justify-between bg-green-300">
        <Header isSignedIn={false} />
        <div className="flex flex-col justify-between items-center">
          <p className="text-7xl text-center  p-2 m-2">A Garden Monitoring System</p>
          <Link className=" p-2 rounded bg-white " href={"/dashboard"}>Dashboard</Link>
        </div>
        <Footer />
      </div>
    </>
  )
} 