import { Link } from "react-router-dom";


export default function Header(props: { isSignedIn: boolean, username: string }) {

    return (
        <>
            <div className="flex justify-between bg-white  border rounded-xl  m-1">
                <Link to="/"><header className="text text-4xl p-4 font-extrabold">Gardenif</header></Link>
                <div className="flex flex-row items-start">
                    <>
                        {props.isSignedIn ?
                            <>
                                <Link className="rounded p-1 m-1 text hover:underline" to='/dashboard'> {props.username}</Link>
                                <Link className="rounded p-1 m-1 bg-slate hover:bg-slate-100 active:bg-slate-200" to='/signout'> Sign Out</Link>
                            </>
                            :
                            <> <Link className="rounded p-1 m-1 bg-slate hover:bg-slate-100 active:bg-slate-200" to='/signin'> Sign In</Link>
                                <Link className="rounded p-1 m-1 bg-slate hover:bg-slate-100 active:bg-slate-200" to='/signup'> Sign Up</Link>
                            </>
                        }</>
                </div>
            </div>
        </>
    )
}