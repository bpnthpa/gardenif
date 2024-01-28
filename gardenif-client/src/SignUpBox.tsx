'use client'

import { ChangeEvent, FormEvent, useState } from "react"
import { EnumUiTypes, IPropsSignUpBox } from "./interfaces";

export default function SignUpBox(prop:IPropsSignUpBox) {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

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



    async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
        event.preventDefault();
        //validate username, email, password
        const res =  await fetch('');
    }

    return (
        <>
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
                    <button
                        className="justify-center rounded bg-blue-500   font-semibold  text-white  hover:bg-blue-600 m-2"
                        type="submit">
                        Sign up
                    </button>
                </form>
                <p
                    className="text-center">
                    Already registered?{' '}
                    <a
                        href="#"
                        onClick={()=>prop.setUi(EnumUiTypes.UI_SIGNIN)}
                        className="font-semibold text-blue-500 hover:text-blue-600">
                        Sign in
                    </a>
                </p>
            </div>
        </>
    )
}