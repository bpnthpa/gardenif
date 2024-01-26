import { EnumUiTypes, IPropsSignInBox } from "./interfaces";

export default function SignInBox(prop: IPropsSignInBox) {
    return (
        <div className="flex flex-1 flex-col justify-center items-center">
            <h2 className="text-center font-extrabold mb-10">
                Sign in to your account
            </h2>
            <form className="flex flex-col">
                <label>Email Address</label>
                <input className="rounded" type="text" placeholder=""></input>
                <label>Password</label>
                <input className="rounded" type="password" placeholder="" />
                <button className="justify-center rounded bg-blue-500   font-semibold  text-white  hover:bg-blue-600 m-2" type="submit">
                    Sign in
                </button>
            </form>
            <p className="text-center">
                Not registered?{' '}
                <a href='#' onClick={()=>prop.setUi(EnumUiTypes.UI_SIGNUP)} >
                    Create account
                </a>
            </p>
        </div>
    )
}