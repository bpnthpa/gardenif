import Header from "@/components/Header";
import Dashboard from "./Dashboard";
import Footer from "@/components/Footer";

export default function DashboardPage() {
    return (
        <>
            <Header isSignedIn={false} />
            <Dashboard />
            <Footer />
        </>
    )
}