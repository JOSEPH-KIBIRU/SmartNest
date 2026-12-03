"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "convex/react";
import {
  ShoppingCart,
  Menu,
  X,
  Search,
  User,
  Store,
  LogIn,
  LogOut,
  LayoutDashboard,
  Heart,
  Package,
  ChevronDown,
} from "lucide-react";
import { useCart } from "../../contexts/CartContext";
import { useAuth } from "../../contexts/AuthContext";
import { useFavorites } from "../../contexts/FavoritesContext";
import { api } from "../../../convex/_generated/api";

const PRIMARY_LINKS = [
  { href: "/new-arrivals", label: "New Arrivals" },
  { href: "/deals", label: "Deals" },
  { href: "/rack", label: "Clothing Rack" },
  { href: "/category/fashion", label: "Fashion" },
  { href: "/category/electronics", label: "Electronics" },
  { href: "/category/phones-tablets", label: "Phones" },
  { href: "/category/computers", label: "Computers" },
  { href: "/category/home-kitchen", label: "Home & Kitchen" },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [q, setQ] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const { totalItems, setIsOpen } = useCart();
  const { isAuthenticated, login, logout, isAdmin, isLoading } = useAuth();
  const { favoriteCount } = useFavorites();
  const router = useRouter();
  const categories = useQuery(api.categories.getAll);

  const topLevel = (categories ?? []).filter((category) => !category.parentId);
  const childrenOf = (parentId) =>
    (categories ?? []).filter((category) => category.parentId === parentId);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const onSearch = (event) => {
    event.preventDefault();
    if (!q.trim()) return;
    router.push(`/search?q=${encodeURIComponent(q.trim())}`);
    setQ("");
    setMenuOpen(false);
    setCategoriesOpen(false);
  };

  const closeAll = () => {
    setMenuOpen(false);
    setCategoriesOpen(false);
  };

  return (
    <header className="sticky top-0 z-50">
      <div className="bg-gray-900 text-gray-300 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-8 flex items-center justify-between">
          <p>Free delivery from KSh 50,000 · Cash on delivery</p>
          <a href="tel:+254738119756" className="hover:text-white">+254 738 119 756</a>
        </div>
      </div>

      <nav className={`bg-white border-b border-gray-200 transition-shadow ${scrolled ? "shadow-md" : ""}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-4">
            <Link href="/" onClick={closeAll} className="flex items-center gap-2 flex-shrink-0">
              <Store className="h-8 w-8 text-emerald-700" />
              <span className="text-xl font-bold text-gray-900">SmartNest</span>
            </Link>

            <form onSubmit={onSearch} className="hidden md:flex flex-1 max-w-2xl">
              <div className="relative w-full">
                <input
                  type="text"
                  value={q}
                  onChange={(event) => setQ(event.target.value)}
                  placeholder="Search products, brands and categories..."
                  aria-label="Search products"
                  className="w-full pl-11 pr-4 py-2.5 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-transparent"
                />
                <Search className="absolute left-4 top-3 h-5 w-5 text-gray-400" />
              </div>
            </form>

            <div className="hidden md:flex items-center gap-1">
              {isAdmin && (
                <Link href="/admin" className="flex items-center gap-1 px-3 py-2 text-sm font-medium text-gray-700 hover:text-emerald-700">
                  <LayoutDashboard className="h-4 w-4" /> Admin
                </Link>
              )}
              <Link href="/favorites" aria-label="Wishlist" className="relative p-2 text-gray-700 hover:text-emerald-700">
                <Heart className="h-5 w-5" />
                {favoriteCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-red-600 text-white text-[10px] font-bold rounded-full h-4 min-w-4 px-1 flex items-center justify-center">
                    {favoriteCount}
                  </span>
                )}
              </Link>
              <Link href={isAuthenticated ? "/account" : "/login"} aria-label="Account" className="p-2 text-gray-700 hover:text-emerald-700">
                <User className="h-5 w-5" />
              </Link>
              <Link href="/orders" aria-label="Orders" className="p-2 text-gray-700 hover:text-emerald-700">
                <Package className="h-5 w-5" />
              </Link>
              <button onClick={() => setIsOpen(true)} aria-label="Open cart" className="relative p-2 text-gray-700 hover:text-emerald-700">
                <ShoppingCart className="h-6 w-6" />
                {totalItems > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-emerald-700 text-white text-[10px] font-bold rounded-full h-4 min-w-4 px-1 flex items-center justify-center">
                    {totalItems}
                  </span>
                )}
              </button>
              {isLoading ? (
                <span className="text-xs text-gray-400 px-2">...</span>
              ) : isAuthenticated ? (
                <button onClick={() => logout()} className="flex items-center gap-1 px-3 py-2 text-sm text-gray-700 hover:text-red-600">
                  <LogOut className="h-4 w-4" /> Logout
                </button>
              ) : (
                <button onClick={() => login()} className="flex items-center gap-1 px-4 py-2 text-sm font-semibold text-white bg-emerald-700 rounded-full hover:bg-emerald-800">
                  <LogIn className="h-4 w-4" /> Login
                </button>
              )}
            </div>

            <div className="md:hidden flex items-center gap-2">
              <button onClick={() => setIsOpen(true)} aria-label="Open cart" className="relative p-2 text-gray-700">
                <ShoppingCart className="h-6 w-6" />
                {totalItems > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-emerald-700 text-white text-[10px] font-bold rounded-full h-4 min-w-4 px-1 flex items-center justify-center">
                    {totalItems}
                  </span>
                )}
              </button>
              <button onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? "Close menu" : "Open menu"} className="p-2 text-gray-700">
                {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-1 h-11 overflow-x-auto overflow-y-hidden whitespace-nowrap">
            <button
              onClick={() => setCategoriesOpen(!categoriesOpen)}
              className="flex items-center gap-1 px-3 py-2 text-sm font-semibold text-gray-900 hover:text-emerald-700 whitespace-nowrap flex-shrink-0"
            >
              All Categories <ChevronDown className="h-4 w-4" />
            </button>
            {PRIMARY_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="px-2.5 py-2 text-sm text-gray-700 hover:text-emerald-700 whitespace-nowrap flex-shrink-0"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>

        {categoriesOpen && (
          <div className="hidden md:block absolute left-0 right-0 bg-white border-t border-gray-200 shadow-xl">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-2 lg:grid-cols-4 gap-6">
              {topLevel.map((category) => {
                const children = childrenOf(category._id);
                return (
                  <div key={category._id}>
                    <Link
                      href={`/category/${category.slug}`}
                      onClick={closeAll}
                      className="font-semibold text-gray-900 hover:text-emerald-700"
                    >
                      {category.name}
                    </Link>
                    {children.length > 0 && (
                      <ul className="mt-2 space-y-1">
                        {children.slice(0, 6).map((child) => (
                          <li key={child._id}>
                            <Link
                              href={`/category/${child.slug}`}
                              onClick={closeAll}
                              className="text-sm text-gray-600 hover:text-emerald-700"
                            >
                              {child.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </nav>

      {menuOpen && (
        <div className="md:hidden bg-white border-b border-gray-200 max-h-[80vh] overflow-y-auto">
          <div className="p-4 space-y-4">
            <form onSubmit={onSearch} className="relative">
              <input
                type="text"
                value={q}
                onChange={(event) => setQ(event.target.value)}
                placeholder="Search products..."
                aria-label="Search products"
                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-full"
              />
              <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
            </form>

            <div className="space-y-1">
              {PRIMARY_LINKS.map((link) => (
                <Link key={link.href} href={link.href} onClick={closeAll} className="block px-3 py-2 text-gray-800 hover:bg-gray-50 rounded-lg">
                  {link.label}
                </Link>
              ))}
            </div>

            <div className="border-t border-gray-100 pt-3 space-y-1">
              {topLevel.map((category) => (
                <div key={category._id}>
                  <Link href={`/category/${category.slug}`} onClick={closeAll} className="block px-3 py-2 font-medium text-gray-900 hover:bg-gray-50 rounded-lg">
                    {category.name}
                  </Link>
                  {childrenOf(category._id).slice(0, 4).map((child) => (
                    <Link key={child._id} href={`/category/${child.slug}`} onClick={closeAll} className="block pl-6 pr-3 py-1.5 text-sm text-gray-600 hover:bg-gray-50 rounded-lg">
                      {child.name}
                    </Link>
                  ))}
                </div>
              ))}
            </div>

            <div className="border-t border-gray-100 pt-3 grid grid-cols-2 gap-2">
              <Link href="/favorites" onClick={closeAll} className="px-3 py-2 text-sm text-gray-800 border border-gray-200 rounded-lg">Wishlist</Link>
              <Link href="/orders" onClick={closeAll} className="px-3 py-2 text-sm text-gray-800 border border-gray-200 rounded-lg">Orders</Link>
              <Link href={isAuthenticated ? "/account" : "/login"} onClick={closeAll} className="px-3 py-2 text-sm text-gray-800 border border-gray-200 rounded-lg">
                {isAuthenticated ? "My Account" : "Login"}
              </Link>
              {isAdmin && (
                <Link href="/admin" onClick={closeAll} className="px-3 py-2 text-sm text-gray-800 border border-gray-200 rounded-lg">Admin</Link>
              )}
            </div>

            {isAuthenticated && (
              <button onClick={() => { closeAll(); logout(); }} className="w-full px-3 py-2 text-sm text-red-600 border border-red-200 rounded-lg">
                Logout
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
