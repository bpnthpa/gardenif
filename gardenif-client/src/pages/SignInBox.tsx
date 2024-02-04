import { ChangeEvent, FormEvent, useState } from "react";
import { ISignInInfo } from "../interfaces";
import { Link, useNavigate } from "react-router-dom";
import Header from "./Header";

export default function SignInBox() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const navigate = useNavigate();

    function handleEmailChange(event: ChangeEvent<HTMLInputElement>): void {
        event.preventDefault();
        setEmail(event.target.value);
    }

    function handlePasswordChange(event: ChangeEvent<HTMLInputElement>): void {
        event.preventDefault();
        setPassword(event.target.value);
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
        event.preventDefault();
        //validate username, email, password
        const body: ISignInInfo = {
            email: email,
            password: password
        };

        const res = await fetch(
            `${process.env.REACT_APP_API_URL}/api/user/login`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(body)
            }
        );
        //console.log(JSON.stringify(await res.json(), null, 2));
        //console.log(JSON.stringify(body));
        if (!res.ok) {
            alert(`Sign in failed: ${(await res.json()).message}. Try again!`);
        }
        else {
            navigate('/dashboard');
        }
    }

    return (
        <>
            <Header />
            <div
                className="flex flex-1 flex-col justify-center items-center">
                <h2
                    className="text-center font-extrabold mb-10">
                    Sign in to your account
                </h2>
                <form
                    className="flex flex-col"
                    onSubmit={handleSubmit}>
                    <label>Email Address</label>
                    <input
                        className="rounded invalid:text-gray-500"
                        type="email"
                        placeholder=""
                        required
                        value={email}
                        onChange={handleEmailChange}
                    />
                    <label>
                        Password
                    </label>
                    <input
                        className="rounded invalid:text-gray-500"
                        type="password"
                        placeholder=""
                        required
                        minLength={8}
                        value={password}
                        onChange={handlePasswordChange}
                    />
                    <button
                        className="justify-center rounded bg-blue-500   font-semibold  text-white  hover:bg-blue-600 m-2"
                        type="submit">
                        Sign in
                    </button>
                </form>
                <p
                    className="text-center">
                    Not registered?{' '}
                    <Link
                        to="/signup">
                        Sign Up
                    </Link>
                </p>
            </div>
        </>
    )
}