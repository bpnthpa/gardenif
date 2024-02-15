import Header from "@/components/Header";
import SignInBox from "./SignInBox";
import Footer from "@/components/Footer";

export default function Page() {


    return (
        <>
            <div className="flex flex-col min-h-screen justify-between item bg-green-300">
                <Header />
                <SignInBox />
                <Footer />
            </div>
        </>
    )
}