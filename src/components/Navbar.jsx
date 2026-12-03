"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { useCart } from "@/context/CartContext";
import {
  Search,
  User,
  ShoppingBag,
  ChevronDown,
  LayoutDashboard,
  Package,
  LogOut,
  Menu,
  X,
  Heart,
} from "lucide-react";

const OCCASIONS = ["Birthday", "Anniversary", "Wedding", "Kids", "Corporate"];

export default function Navbar() {
  const router = useRouter();
  const { data: session } = useSession();
  const { itemCount, setIsDrawerOpen } = useCart();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [accountOpen, setAccountOpen] = useState(false);
  const [occasionsOpen, setOccasionsOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearchOpen(false);
    router.push(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-rose-100/80 bg-[#FDF9F6]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#F45D7E] to-[#E04366] text-white shadow-sm shadow-rose-300/50 transition-transform group-hover:scale-105">
            <Heart className="h-4 w-4 fill-white" />
          </div>
          <div className="leading-none">
            <span
              className="block text-xl font-bold tracking-tight text-[#1F191A]"
              style={{ fontFamily: "var(--font-playfair), Georgia, serif" }}
            >
              Cake's Bake
            </span>
            <span className="text-[9px] font-semibold uppercase tracking-[0.22em] text-[#8E7B7D]">
              By Suchona
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-7 text-sm font-medium text-[#4A3F40] md:flex">
          <Link
            href="/"
            className="text-[#F45D7E] font-semibold transition-colors hover:text-[#E04366]"
          >
            Home
          </Link>
          <Link href="/shop" className="transition-colors hover:text-[#F45D7E]">
            Shop
          </Link>
          <Link
            href="/shop?category=Signature+Cakes"
            className="transition-colors hover:text-[#F45D7E]"
          >
            Cakes
          </Link>

          <div
            className="relative"
            onMouseEnter={() => setOccasionsOpen(true)}
            onMouseLeave={() => setOccasionsOpen(false)}
          >
            <button
              type="button"
              onClick={() => setOccasionsOpen((v) => !v)}
              className="flex items-center gap-1 py-1 transition-colors hover:text-[#F45D7E]"
            >
              <span>Occasions</span>
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
            {occasionsOpen && (
              <div className="absolute left-0 top-full w-48 rounded-2xl border border-rose-100 bg-white p-2 shadow-xl shadow-rose-900/5">
                {OCCASIONS.map((occ) => (
                  <Link
                    key={occ}
                    href={`/shop?occasion=${encodeURIComponent(occ)}`}
                    onClick={() => setOccasionsOpen(false)}
                    className="block rounded-xl px-3.5 py-2 text-sm text-[#4A3F40] transition-colors hover:bg-[#FDF0F2] hover:text-[#F45D7E]"
                  >
                    {occ} Cakes
                  </Link>
                ))}
              </div>
            )}
          </div>

          <Link
            href="/orders"
            className="transition-colors hover:text-[#F45D7E]"
          >
            My Orders
          </Link>

          {session?.user?.role === "admin" && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#FDF0F2] px-3 py-1 text-xs font-semibold text-[#F45D7E] transition-colors hover:bg-[#F45D7E] hover:text-white"
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              Admin
            </Link>
          )}
        </nav>

        {/* Right Utility Icons */}
        <div className="flex items-center gap-2 sm:gap-3">
          {searchOpen ? (
            <form
              onSubmit={handleSearch}
              className="hidden items-center sm:flex"
            >
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search cakes..."
                className="w-44 rounded-full border border-rose-200 bg-white px-3.5 py-1.5 text-sm outline-none focus:border-[#F45D7E]"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="ml-1 rounded-full p-1.5 text-[#6E6263] hover:bg-rose-50"
              >
                <X className="h-4 w-4" />
              </button>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search cakes"
              className="rounded-full p-2 text-[#4A3F40] transition-colors hover:bg-rose-50 hover:text-[#F45D7E]"
            >
              <Search className="h-5 w-5" />
            </button>
          )}

          {/* Account Menu */}
          <div className="relative">
            {session?.user ? (
              <>
                <button
                  type="button"
                  onClick={() => setAccountOpen((v) => !v)}
                  className="flex items-center gap-2 rounded-full border border-rose-100 bg-white py-1 pl-1.5 pr-3 text-sm font-medium text-[#1F191A] shadow-xs transition-colors hover:border-rose-200"
                >
                  {session.user.image ? (
                    <img
                      src={session.user.image}
                      alt={session.user.name || "User"}
                      className="h-7 w-7 rounded-full object-cover"
                    />
                  ) : (
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#FDF0F2] text-xs font-bold text-[#F45D7E]">
                      {(session.user.name || "U")[0].toUpperCase()}
                    </span>
                  )}
                  <span className="hidden max-w-[90px] truncate sm:inline">
                    {session.user.name?.split(" ")[0]}
                  </span>
                </button>

                {accountOpen && (
                  <div className="absolute right-0 top-full mt-2 w-56 rounded-2xl border border-rose-100 bg-white p-2 shadow-xl shadow-rose-900/10">
                    <div className="border-b border-rose-50 px-3 py-2">
                      <p className="truncate text-sm font-semibold text-[#1F191A]">
                        {session.user.name}
                      </p>
                      <p className="truncate text-xs text-[#6E6263]">
                        {session.user.email}
                      </p>
                    </div>
                    {session.user.role === "admin" && (
                      <Link
                        href="/admin"
                        onClick={() => setAccountOpen(false)}
                        className="mt-1 flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#F45D7E] hover:bg-[#FDF0F2]"
                      >
                        <LayoutDashboard className="h-4 w-4" />
                        Admin Dashboard
                      </Link>
                    )}
                    <Link
                      href="/orders"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-[#4A3F40] hover:bg-rose-50"
                    >
                      <Package className="h-4 w-4" />
                      My Orders
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setAccountOpen(false);
                        signOut({ callbackUrl: "/" });
                      }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm text-rose-600 hover:bg-rose-50"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign Out
                    </button>
                  </div>
                )}
              </>
            ) : (
              <Link
                href="/login"
                aria-label="Sign in"
                className="flex items-center gap-1.5 rounded-full p-2 text-[#4A3F40] transition-colors hover:bg-rose-50 hover:text-[#F45D7E]"
              >
                <User className="h-5 w-5" />
              </Link>
            )}
          </div>

          {/* Cart Button */}
          <button
            type="button"
            onClick={() => setIsDrawerOpen(true)}
            aria-label="Open cart"
            className="relative rounded-full p-2 text-[#4A3F40] transition-colors hover:bg-rose-50 hover:text-[#F45D7E]"
          >
            <ShoppingBag className="h-5 w-5" />
            {itemCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#F45D7E] px-1 text-[11px] font-bold text-white shadow-sm">
                {itemCount}
              </span>
            )}
          </button>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="rounded-full p-2 text-[#4A3F40] hover:bg-rose-50 md:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileOpen && (
        <div className="border-t border-rose-100 bg-white px-4 py-4 md:hidden">
          <form onSubmit={handleSearch} className="mb-3 flex gap-2">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search cakes..."
              className="flex-1 rounded-full border border-rose-200 px-4 py-2 text-sm outline-none focus:border-[#F45D7E]"
            />
            <button
              type="submit"
              className="rounded-full bg-[#F45D7E] px-4 py-2 text-sm font-semibold text-white"
            >
              Go
            </button>
          </form>
          <div className="flex flex-col space-y-2 text-sm font-medium">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 hover:bg-rose-50"
            >
              Home
            </Link>
            <Link
              href="/shop"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 hover:bg-rose-50"
            >
              Shop All Cakes
            </Link>
            <Link
              href="/orders"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 hover:bg-rose-50"
            >
              My Orders
            </Link>
            {session?.user?.role === "admin" && (
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg bg-[#FDF0F2] px-3 py-2 font-semibold text-[#F45D7E]"
              >
                Admin Dashboard
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
