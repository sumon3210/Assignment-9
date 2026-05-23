import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { navigate, usePath } from "../lib/router";
import ThemeToggle from "./ThemeToggle";
import { Menu, X, LogOut, Plus, List, BookOpen, GraduationCap, ChevronDown, Sparkles } from "lucide-react";

export default function Navbar() {
  const { user, logout } = useAuth();
  const currentPath = usePath();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  const navItems = [
    { label: "Home", path: "/" },
    { label: "Rooms", path: "/rooms" },
  ];

  const handleNav = (path: string) => {
    navigate(path);
    setMobileMenuOpen(false);
    setProfileDropdownOpen(false);
  };

  const activeClass = (path: string) => {
    if (path === "/") {
      return currentPath === "/"
        ? "text-emerald-600 dark:text-emerald-400 font-semibold"
        : "text-gray-600 dark:text-zinc-300 hover:text-emerald-600 dark:hover:text-emerald-400";
    }
    return currentPath.startsWith(path)
      ? "text-emerald-600 dark:text-emerald-400 font-semibold"
      : "text-gray-600 dark:text-zinc-300 hover:text-emerald-600 dark:hover:text-emerald-400";
  };

  return (
    <nav className="sticky top-0 z-40 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md border-b border-gray-100 dark:border-zinc-900 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Logo & Platform Title */}
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => handleNav("/")} id="navbar-logo-container">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 dark:bg-emerald-500 flex items-center justify-center text-white font-bold text-lg shadow-md shadow-emerald-500/10">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-gray-900 via-emerald-800 to-emerald-600 dark:from-white dark:via-zinc-200 dark:to-emerald-400 bg-clip-text text-transparent">
                StudyNook
              </span>
              <span className="text-[10px] font-medium text-gray-400 dark:text-zinc-500 uppercase tracking-widest font-mono">
                Library Booking
              </span>
            </div>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8" id="desktop-nav-links">
            {navItems.map((item) => (
              <button
                key={item.path}
                onClick={() => handleNav(item.path)}
                className={`cursor-pointer text-sm font-medium transition-colors py-1 ${activeClass(item.path)}`}
              >
                {item.label}
              </button>
            ))}

            {user && (
              <>
                <button
                  onClick={() => handleNav("/add-room")}
                  className={`cursor-pointer text-sm font-medium transition-colors py-1 flex items-center gap-1.5 ${activeClass("/add-room")}`}
                >
                  <Plus className="w-4 h-4" /> Add Room
                </button>
                <button
                  onClick={() => handleNav("/my-listings")}
                  className={`cursor-pointer text-sm font-medium transition-colors py-1 flex items-center gap-1.5 ${activeClass("/my-listings")}`}
                >
                  <List className="w-4 h-4" /> My Listings
                </button>
                <button
                  onClick={() => handleNav("/my-bookings")}
                  className={`cursor-pointer text-sm font-medium transition-colors py-1 flex items-center gap-1.5 ${activeClass("/my-bookings")}`}
                >
                  <BookOpen className="w-4 h-4" /> My Bookings
                </button>
              </>
            )}
          </div>

          {/* Controls: Theme Toggle & Logging Status */}
          <div className="hidden md:flex items-center gap-4">
            <ThemeToggle />

            {!user ? (
              <div className="flex items-center gap-3">
                <button
                  onClick={() => handleNav("/login")}
                  className="cursor-pointer text-sm font-medium text-gray-700 dark:text-zinc-200 hover:text-emerald-600 dark:hover:text-emerald-400 px-3 py-2"
                >
                  Login
                </button>
                <button
                  onClick={() => handleNav("/login")} // Handled by Tab toggle in login view
                  className="cursor-pointer text-sm font-medium bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl transition-all duration-200 shadow-sm hover:shadow-emerald-500/10"
                >
                  Register
                </button>
              </div>
            ) : (
              <div className="relative">
                <button
                  onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                  className="flex items-center gap-2 cursor-pointer focus:outline-none"
                  id="profile-dropdown-trigger"
                >
                  <img
                    referrerPolicy="no-referrer"
                    src={user.photoURL}
                    alt={user.name}
                    className="w-9 h-9 rounded-full object-cover ring-2 ring-emerald-500/30"
                  />
                  <div className="flex items-center text-left max-w-[120px]">
                    <span className="text-sm font-semibold truncate text-gray-800 dark:text-zinc-200">
                      {user.name.split(" ")[0]}
                    </span>
                    <ChevronDown className="w-4 h-4 ml-0.5 text-gray-400 dark:text-zinc-500" />
                  </div>
                </button>

                {profileDropdownOpen && (
                  <div
                    className="absolute right-0 mt-2 w-56 rounded-2xl bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800/80 shadow-xl py-2 z-50 animate-in fade-in slide-in-from-top-3 duration-200"
                    id="profile-dropdown-menu"
                  >
                    <div className="px-4 py-2.5 border-b border-gray-50 dark:border-zinc-850">
                      <p className="text-xs text-gray-400 dark:text-zinc-500 font-medium font-mono uppercase tracking-wider">Signed in as</p>
                      <p className="text-sm font-bold text-gray-900 dark:text-white truncate">{user.name}</p>
                      <p className="text-xs text-gray-500 dark:text-zinc-400 truncate mt-0.5">{user.email}</p>
                    </div>
                    <div className="py-1">
                      <button
                        onClick={() => handleNav("/add-room")}
                        className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-zinc-300 hover:bg-gray-50 dark:hover:bg-zinc-800 flex items-center gap-2 cursor-pointer"
                      >
                        <Plus className="w-4 h-4 text-gray-450" /> Add New Room
                      </button>
                      <button
                        onClick={() => handleNav("/my-listings")}
                        className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-zinc-300 hover:bg-gray-50 dark:hover:bg-zinc-800 flex items-center gap-2 cursor-pointer"
                      >
                        <List className="w-4 h-4 text-gray-450" /> Manage My Rooms
                      </button>
                      <button
                        onClick={() => handleNav("/my-bookings")}
                        className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-zinc-300 hover:bg-gray-50 dark:hover:bg-zinc-800 flex items-center gap-2 cursor-pointer"
                      >
                        <BookOpen className="w-4 h-4 text-gray-450" /> My Reservings
                      </button>
                    </div>
                    <div className="border-t border-gray-50 dark:border-zinc-850 pt-1">
                      <button
                        onClick={async () => {
                          await logout();
                          handleNav("/");
                        }}
                        className="w-full text-left px-4 py-2.5 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 flex items-center gap-2 cursor-pointer font-medium"
                      >
                        <LogOut className="w-4 h-4" /> Terminate Session
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Mobile hamburger/close control */}
          <div className="flex md:hidden items-center gap-3">
            <ThemeToggle />
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl bg-gray-50 hover:bg-gray-100 dark:bg-zinc-900 dark:hover:bg-zinc-850 text-gray-700 dark:text-zinc-200 cursor-pointer"
              aria-label="Toggle mobile menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-gray-100 dark:border-zinc-900 bg-white dark:bg-zinc-950 px-4 pt-2 pb-6 space-y-3 transition-colors duration-200">
          <div className="space-y-1">
            {navItems.map((item) => (
              <button
                key={item.path}
                onClick={() => handleNav(item.path)}
                className={`w-full text-left block px-3 py-2 rounded-xl text-base font-medium ${
                  currentPath === item.path
                    ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 font-semibold"
                    : "text-gray-600 dark:text-zinc-300 hover:bg-gray-50 dark:hover:bg-zinc-900"
                }`}
              >
                {item.label}
              </button>
            ))}

            {user && (
              <>
                <button
                  onClick={() => handleNav("/add-room")}
                  className={`w-full text-left block px-3 py-2 rounded-xl text-base font-medium ${
                    currentPath === "/add-room"
                      ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 font-semibold"
                      : "text-gray-600 dark:text-zinc-300 hover:bg-gray-50 dark:hover:bg-zinc-900"
                  }`}
                >
                  Add Room
                </button>
                <button
                  onClick={() => handleNav("/my-listings")}
                  className={`w-full text-left block px-3 py-2 rounded-xl text-base font-medium ${
                    currentPath === "/my-listings"
                      ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 font-semibold"
                      : "text-gray-600 dark:text-zinc-300 hover:bg-gray-50 dark:hover:bg-zinc-900"
                  }`}
                >
                  My Listings
                </button>
                <button
                  onClick={() => handleNav("/my-bookings")}
                  className={`w-full text-left block px-3 py-2 rounded-xl text-base font-medium ${
                    currentPath === "/my-bookings"
                      ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 font-semibold"
                      : "text-gray-600 dark:text-zinc-300 hover:bg-gray-50 dark:hover:bg-zinc-900"
                  }`}
                >
                  My Bookings
                </button>
              </>
            )}
          </div>

          <div className="pt-4 border-t border-gray-100 dark:border-zinc-900">
            {user ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3 px-3">
                  <img
                    src={user.photoURL}
                    alt={user.name}
                    className="w-10 h-10 rounded-full object-cover ring-2 ring-emerald-500/20"
                  />
                  <div>
                    <h3 className="text-sm font-bold text-gray-900 dark:text-white">{user.name}</h3>
                    <p className="text-xs text-gray-500 dark:text-zinc-400 truncate max-w-[200px]">{user.email}</p>
                  </div>
                </div>
                <button
                  onClick={async () => {
                    await logout();
                    handleNav("/");
                  }}
                  className="w-full text-center block px-4 py-2.5 rounded-xl border border-red-200 dark:border-red-900/30 text-red-650 hover:bg-red-50 dark:hover:bg-red-950/20 text-sm font-semibold transition"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => handleNav("/login")}
                  className="w-full py-2.5 text-center text-sm font-medium text-gray-700 dark:text-zinc-200 hover:bg-gray-50 dark:hover:bg-zinc-900 rounded-xl"
                >
                  Log In
                </button>
                <button
                  onClick={() => handleNav("/login")}
                  className="w-full py-2.5 bg-emerald-600 text-white text-sm font-medium rounded-xl hover:bg-emerald-700 transition shadow-sm"
                >
                  Register
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
