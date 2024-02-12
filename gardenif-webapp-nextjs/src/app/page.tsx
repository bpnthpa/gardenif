import Image from "next/image";

export default function Home() {
  return (
    <>
      <ul>
        <li>
          <a
            href="/signup">
            Sign Up
          </a>
        </li>
        <li>
          <a
            href="/signin">
            Sign In
          </a>
        </li>
        <li>
          <a
            href="/dashboard">
            Dashboard
          </a>
        </li>
      </ul>
    </>
  )
}