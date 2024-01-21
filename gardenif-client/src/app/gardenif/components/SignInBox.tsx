
export default function SignInBox() {
    return (
        <div className="flex flex-1 flex-col justify-center items-center">
            <h2 className="text-center font-extrabold mb-10">
                Sign in to your account
            </h2>
            <form className="flex flex-col bg-gray-200 rounded p-10">
                <label>Email Address</label>
                <input className="rounded" type="text" placeholder=""></input>
                <label>Password</label>
                <input className="rounded" type="password" placeholder="" />
                <button className="justify-center rounded bg-blue-500   font-semibold  text-white  hover:bg-blue-600 m-2" type="submit">
                    Sign in
                </button>
                <p className="text-center">
                    Not registered?{' '}
                    <a href="#" className="font-semibold text-blue-500 hover:text-blue-600">
                        Create account
                    </a>
                </p>
            </form>
        </div>
    )
}