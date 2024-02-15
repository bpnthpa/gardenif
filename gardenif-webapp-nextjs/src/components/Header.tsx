export default function Header() {
    return (
        <>
            <div className="  flex justify-between">
                <header className=" text text-4xl  p-4 ">Gardenif</header>
                <div className="">
                    <button className=" rounded p-1 m-1  bg-white"> Sign In</button>
                    <button className="  rounded p-1 m-1   bg-white"> Sign Up</button>
                </div>
            </div>
        </>
    )
}