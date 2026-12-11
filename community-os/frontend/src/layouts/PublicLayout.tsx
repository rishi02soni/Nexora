import { Outlet } from "react-router-dom"
import Navbar from "@/components/landing/Navbar"
import Footer from "@/components/landing/Footer"

export default function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-zinc-950 text-white">

      <Navbar />

      <div className="flex-1">
        <Outlet />
      </div>

      <Footer />

    </div>
  )
}