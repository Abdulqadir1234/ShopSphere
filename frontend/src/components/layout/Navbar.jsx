import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import {
  CircleUser,
  LayoutDashboard,
  LoaderCircle,
  LogIn,
  LogOut,
  Menu,
  ShoppingBag,
  UserPlus,
  X,
} from 'lucide-react'
import { useAuthStore } from '../../stores/authStore'

const navLinkClass = ({ isActive }) =>
  `inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
    isActive
      ? 'bg-indigo-50 text-indigo-700'
      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
  }`

function getInitials(name) {
  const initials = (name ?? '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()

  return initials || 'U'
}

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const user = useAuthStore((state) => state.user)
  const logout = useAuthStore((state) => state.logout)
  const navigate = useNavigate()
  const isAdmin = user?.role === 'admin'

  const closeMenu = () => setMobileOpen(false)

  const handleLogout = async () => {
    setLoggingOut(true)
    await logout()
    setLoggingOut(false)
    closeMenu()
    navigate('/')
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          onClick={closeMenu}
          className="flex shrink-0 items-center gap-2.5"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm shadow-indigo-600/25">
            <ShoppingBag aria-hidden="true" className="h-5 w-5" />
          </span>
          <span className="text-lg font-bold tracking-tight text-slate-900">
            ShopSphere
          </span>
        </Link>

        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-1 md:flex"
        >
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          {user && (
            <NavLink to="/account" className={navLinkClass}>
              <CircleUser aria-hidden="true" className="h-4 w-4" />
              Account
            </NavLink>
          )}
          {isAdmin && (
            <NavLink to="/admin" className={navLinkClass}>
              <LayoutDashboard aria-hidden="true" className="h-4 w-4" />
              Admin
            </NavLink>
          )}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {user ? (
            <>
              <span className="mr-1 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 py-1 pl-1 pr-3 text-sm">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-600 text-xs font-semibold text-white">
                  {getInitials(user.name)}
                </span>
                <span className="max-w-32 truncate font-medium text-slate-700">
                  {user.name}
                </span>
              </span>
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-60"
              >
                {loggingOut ? (
                  <LoaderCircle
                    aria-hidden="true"
                    className="h-4 w-4 animate-spin"
                  />
                ) : (
                  <LogOut aria-hidden="true" className="h-4 w-4" />
                )}
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
              >
                <LogIn aria-hidden="true" className="h-4 w-4" />
                Sign in
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition hover:bg-indigo-700"
              >
                <UserPlus aria-hidden="true" className="h-4 w-4" />
                Create account
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((open) => !open)}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
          aria-controls="mobile-menu"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 transition hover:bg-slate-100 md:hidden"
        >
          {mobileOpen ? (
            <X aria-hidden="true" className="h-5 w-5" />
          ) : (
            <Menu aria-hidden="true" className="h-5 w-5" />
          )}
        </button>
      </div>

      {mobileOpen && (
        <div
          id="mobile-menu"
          className="border-t border-slate-200 bg-white md:hidden"
        >
          <nav
            aria-label="Mobile navigation"
            className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-3 sm:px-6"
          >
            <NavLink
              to="/"
              end
              onClick={closeMenu}
              className={(state) => `${navLinkClass(state)} w-full`}
            >
              Home
            </NavLink>
            {user && (
              <NavLink
                to="/account"
                onClick={closeMenu}
                className={(state) => `${navLinkClass(state)} w-full`}
              >
                <CircleUser aria-hidden="true" className="h-4 w-4" />
                Account
              </NavLink>
            )}
            {isAdmin && (
              <NavLink
                to="/admin"
                onClick={closeMenu}
                className={(state) => `${navLinkClass(state)} w-full`}
              >
                <LayoutDashboard aria-hidden="true" className="h-4 w-4" />
                Admin
              </NavLink>
            )}

            <div className="mt-2 flex flex-col gap-2 border-t border-slate-200 pt-3">
              {user ? (
                <>
                  <div className="flex items-center gap-2 px-1 pb-1 text-sm text-slate-600">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-600 text-xs font-semibold text-white">
                      {getInitials(user.name)}
                    </span>
                    <span className="truncate font-medium text-slate-700">
                      {user.name}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
                  >
                    {loggingOut ? (
                      <LoaderCircle
                        aria-hidden="true"
                        className="h-4 w-4 animate-spin"
                      />
                    ) : (
                      <LogOut aria-hidden="true" className="h-4 w-4" />
                    )}
                    Sign out
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={closeMenu}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                  >
                    <LogIn aria-hidden="true" className="h-4 w-4" />
                    Sign in
                  </Link>
                  <Link
                    to="/register"
                    onClick={closeMenu}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition hover:bg-indigo-700"
                  >
                    <UserPlus aria-hidden="true" className="h-4 w-4" />
                    Create account
                  </Link>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  )
}
