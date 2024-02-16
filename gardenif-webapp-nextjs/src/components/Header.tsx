import { signOutUser } from "@/actions";
import Link from "next/link";

export default function Header(props: { isSignedIn: boolean}) {

    return (
        <>
            <div className="  flex justify-between">
                <Link href="/"><header className=" text text-4xl  p-4">Gardenif</header></Link>
                <div className="flex flex-row items-start">
                    {props?.isSignedIn ?
                        <>
                            <Link className=" rounded p-1 m-1  bg-white" href='/signout'> Sign Out</Link>
                        </>
                        :
                        <>
                            <Link className=" rounded p-1 m-1  bg-white" href='/signin'> Sign In</Link>
                            <Link className=" rounded p-1 m-1  bg-white" href='/signup'> Sign Up</Link>
                        </>
                    }
                </div>
            </div>
        </>
    )
}