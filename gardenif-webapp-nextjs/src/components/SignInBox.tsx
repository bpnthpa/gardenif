import { actionSigninUser } from "@/app/actions";
import Link from "next/link";

export default function SignInBox() {
    
    return (
        <>
            <form action={actionSigninUser}>
                <label>Email:
                    <input name="email" type="email" required />
                </label>
                <label>password:
                    <input name="password" type="password" required />
                </label>
                <button type="submit">Sign in </button>
            </form>
            <text>Not registered? </text>
            <Link href={"/signup"} >Sign up</Link>
        </>
    )
}
