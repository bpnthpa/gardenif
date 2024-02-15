import Header from "@/components/Header";
import SignUpBox from "./SignUpBox";
import Footer from "@/components/Footer";

export default function SignUpPage() {
    return (
        <>
            <main className="flex flex-col h-screen justify-between item  bg-green-300">
                <Header />
                <SignUpBox />
                <Footer />
            </main>
        </>
    )
}