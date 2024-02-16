import Header from "@/components/Header";
import SignUpBox from "./SignUpBox";
import Footer from "@/components/Footer";

export default function SignUpPage() {


    
    return (
        <>
            <main className="flex flex-col h-screen justify-between item  ">
                <Header isSignedIn={false} />
                <SignUpBox />
                <Footer />
            </main>
        </>
    )
}