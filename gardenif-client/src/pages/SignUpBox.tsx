'use client'

import { ChangeEvent, FormEvent, useState } from "react"
import { Link, useNavigate } from "react-router-dom";
import Header from "./Header";
import { ISignUpInfo } from "../interfaces";

export default function SignUpBox() {

    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [inviteCode, setInviteCode] = useState('');

    const navigate = useNavigate();

    function handleUsernameChange(event: ChangeEvent<HTMLInputElement>): void {
        event.preventDefault();
        setUsername(event.target.value);
    }

    function handleEmailChange(event: ChangeEvent<HTMLInputElement>): void {
        event.preventDefault();
        setEmail(event.target.value);
    }

    function handlePasswordChange(event: ChangeEvent<HTMLInputElement>): void {
        event.preventDefault();
        setPassword(event.target.value);
    }

    function handleInviteCodeChange(event: ChangeEvent<HTMLInputElement>): void {
        event.preventDefault();
        setInviteCode(event.target.value);
    }



    async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
        event.preventDefault();
        //validate username, email, password
        const body: ISignUpInfo = {
            username: username,
            email: email,
            password: password,
            inviteCode: inviteCode
        };

        const res = await fetch(
            `${process.env.REACT_APP_API_URL}/api/user/register`,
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
            alert(`Sign up failed: ${(await res.json()).message}. Try again!`);
        }
        else {
            alert('Registered succesfully. You can sign in');
            navigate("/signin");
        }
    }

    return (
        <>
            <Header />
            <div
                className="flex flex-1 flex-col justify-center items-center">
                <h2
                    className="text-center font-extrabold mb-10">
                    Create your account
                </h2>
                <form
                    className="flex flex-col"
                    onSubmit={handleSubmit}>
                    <label>
                        Username
                    </label>
                    <input
                        className="rounded invalid:text-gray-500"
                        type="text"
                        placeholder=""
                        required
                        pattern="^[A-Za-z][A-Za-z0-9_]{7,29}$"
                        value={username}
                        onChange={handleUsernameChange}>
                    </input>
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
                    <label>
                        Invite Code:
                    </label>
                    <input
                        className="rounded invalid:text-gray-500"
                        type="password"
                        placeholder=""
                        required
                        minLength={8}
                        value={inviteCode}
                        onChange={handleInviteCodeChange}
                    />
                    <button
                        className="justify-center rounded bg-blue-500   font-semibold  text-white  hover:bg-blue-600 m-2"
                        type="submit">
                        Sign up
                    </button>
                </form>
                <p
                    className="text-center">
                    Already registered?{' '}
                    <Link
                        to="/signin">
                        Sign In
                    </Link>
                </p>
            </div>
        </>
    )
}