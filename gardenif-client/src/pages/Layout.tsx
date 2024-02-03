import { Link } from "react-router-dom";
import Header from "./Header";

export function Layout() {
    return (
        <>
            <Header />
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
                <li>
                    <Link
                        to="/dashboard">
                        Dashboard
                    </Link>
                </li>
            </ul>
        </>
    )
}