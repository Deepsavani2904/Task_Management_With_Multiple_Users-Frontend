import { NavLink, useNavigate } from 'react-router-dom'
import { apiSlice } from '@/redux/api/apiSlice.ts'
import { disconnectSocket } from '@/socket/socketClient.ts'
import { logout } from '@/redux/slices/authSlice'
import type { SidebarProps } from '@/types/Type'
import { useAppDispatch, useAppSelector } from '@/hooks/useRedux'
import { X } from 'lucide-react'

const Sidebar = ({ open, setOpen }: SidebarProps) => {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const user = useAppSelector((s) => s.auth.user)

  const handleLogout = () => {
    disconnectSocket()                      
    dispatch(logout())
    dispatch(apiSlice.util.resetApiState())
    navigate('/login')
  }

  const navItems = [
    {
      to: '/tasks',
      label: 'My Tasks',
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
        </svg>
      ),
    },
    {
      to: '/assigned-tasks',
      label: 'Assigned to Me',
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
      ),
    },
    {
      to: '/profile',
      label: 'Profile',
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M5.121 17.804A9 9 0 1118.364 4.56M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
    },
  ]

  return (
    <>

      {open && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      <aside
        className={`
            fixed lg:static top-0 left-0 h-full z-50
            w-60 flex flex-col bg-stone-950 border-r border-stone-800
            transform transition-transform duration-300
            ${open ? 'translate-x-0' : '-translate-x-full'}
            lg:translate-x-0
          `}
      >

        <div className="p-5 border-b border-stone-800 shrink-0 flex justify-between items-center">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold">T</span>
            </div>
            <span className="text-white font-bold text-base">TaskFlow</span>
          </div>

          <button
            onClick={() => setOpen(false)}
            className="lg:hidden text-stone-400 hover:text-white"
          >
            <X />
          </button>
        </div>


        <nav className="flex-1 overflow-y-auto p-3 space-y-2">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all border border-transparent ${isActive
                  ? 'bg-orange-500/15 text-orange-400'
                  : 'text-stone-400 hover:text-white hover:bg-stone-800'
                }`
              }
            >
              {item.icon}
              {item.label}
            </NavLink>
          ))}
        </nav>


        <div className="border-t border-stone-800 p-3 shrink-0">
          <div className="flex items-center gap-3 px-3 py-2 mb-2">
            <div className="w-8 h-8 rounded-full bg-orange-500/20 border border-orange-500/30 flex items-center justify-center">
              <span className="text-orange-400 text-sm font-semibold">
                {user?.name?.charAt(0)?.toUpperCase()}
              </span>
            </div>

            <div className="flex-1 min-w-0">
              <p className="text-white text-sm font-medium truncate">
                {user?.name}
              </p>
              <p className="text-stone-500 text-xs truncate">
                {user?.email}
              </p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="w-full cursor-pointer flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-stone-400 hover:text-red-400 hover:bg-red-500/10 transition-all"
          >
            Sign Out
          </button>
        </div>
      </aside>
    </>
  )
}

export default Sidebar