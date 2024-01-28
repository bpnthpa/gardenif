import { Link } from "react-router-dom";

export function Layout() {
    return (
        <>
            <h1>Welcome to Gardenif!</h1>
            <ul>
                <li>
                    <Link
                        to="/signup">
                        Sign Up
                    </Link>
                </li>
                <li>
                    <Link
                        to="/signin">
                        Sign In
                    </Link>
                </li>
            </ul>
        </>
    )
}