import Footer from "@/components/Footer";
import Header from "@/components/Header";

export default function Home() {
  return (
    <>
      <div className="flex flex-col min-h-screen justify-between bg-green-300">
        <Header />
        <div className="flex flex-col justify-between items-center">
          <p className="text-7xl text-center  p-2 m-2">A complete system to monitor your garden</p>
          <button className=" p-2 rounded bg-white ">Dashboard</button>
        </div>
        <Footer />
      </div>
    </>
  )
} 