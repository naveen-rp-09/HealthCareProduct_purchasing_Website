"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function Header() {
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const token = localStorage.getItem("token");
    const user = localStorage.getItem("user");
    if (token && user) {
      const parsed = JSON.parse(user);
      setUserName(parsed.name?.split(" ")[0] || "User");
      setIsLoggedIn(true);
    } else {
      setIsLoggedIn(false);
      setUserName("");
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setIsLoggedIn(false);
    router.push("/login");
  };

  return (
    <header className="bg-green-600 text-white shadow-lg sticky top-0 z-50">
      <div className="container mx-auto flex flex-col md:flex-row md:items-center md:justify-between p-4">
        {/* ====== Left Section (Brand + Username) ====== */}
        <div className="text-center md:text-left">
          <Link href="/" className="text-3xl font-extrabold tracking-wide block">
            VitalMix
          </Link>
          {isLoggedIn && (
            <p className="text-sm italic text-green-100 mt-1">
              Hello, <span className="font-semibold">{userName}</span> 👋
            </p>
          )}
        </div>

        {/* ====== Right Section (Nav Links) ====== */}
        <nav className="hidden md:flex items-center gap-6 mt-4 md:mt-0">
          <Link href="/" className="hover:text-green-200 transition">Home</Link>

          {isLoggedIn ? (
            <>
              <Link href="/cart" className="hover:text-green-200 transition">Cart</Link>
              <Link href="/orders" className="hover:text-green-200 transition">Orders</Link>
              <button
                onClick={handleLogout}
                className="bg-white text-green-700 font-semibold px-4 py-1 rounded hover:bg-green-100 transition"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="hover:text-green-200 transition">Login</Link>
              <Link
                href="/register"
                className="bg-white text-green-700 px-4 py-1 rounded hover:bg-green-100 transition font-semibold"
              >
                Register
              </Link>
            </>
          )}
        </nav>

        {/* ====== Mobile Menu Button ====== */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="md:hidden mt-2 text-2xl focus:outline-none hover:text-green-200"
        >
          ☰
        </button>
      </div>

      {/* ====== Mobile Dropdown ====== */}
      {menuOpen && (
        <div className="md:hidden bg-green-700 text-center py-3 space-y-2">
          <Link
            href="/"
            onClick={() => setMenuOpen(false)}
            className="block py-1 hover:text-green-200"
          >
            Home
          </Link>

          {isLoggedIn ? (
            <>
              <Link
                href="/cart"
                onClick={() => setMenuOpen(false)}
                className="block py-1 hover:text-green-200"
              >
                Cart
              </Link>
              <Link
                href="/orders"
                onClick={() => setMenuOpen(false)}
                className="block py-1 hover:text-green-200"
              >
                Orders
              </Link>
              <button
                onClick={() => {
                  handleLogout();
                  setMenuOpen(false);
                }}
                className="w-4/5 mx-auto bg-green-800 text-white py-1 rounded hover:bg-green-900"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                onClick={() => setMenuOpen(false)}
                className="block py-1 hover:text-green-200"
              >
                Login
              </Link>
              <Link
                href="/register"
                onClick={() => setMenuOpen(false)}
                className="block py-1 hover:text-green-200"
              >
                Register
              </Link>
            </>
          )}
        </div>
      )}
    </header>
  );
}
