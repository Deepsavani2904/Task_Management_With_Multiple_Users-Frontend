import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Menu } from 'lucide-react'
import { useSocket } from '@/hooks/useSocket'
import Sidebar from '@/components/sidebar/Sidebar'
import { useDueTodayNotifier } from '@/hooks/useDueTodayNotifier'

const AppLayout = () => {
  const [ open, setOpen ] = useState(false)
    useSocket()
    useDueTodayNotifier()

  return (
    <div className="h-screen flex bg-stone-950 overflow-hidden">


      <Sidebar open={open} setOpen={setOpen} />


      <div className="flex-1 flex flex-col h-full">


        <div className="lg:hidden flex items-center gap-3 px-4 h-14 border-b border-stone-800 bg-stone-950">


          <button 
            onClick={() => setOpen(true)}
            className="p-2 rounded-md bg-stone-900 border border-stone-700 text-white flex items-center justify-center"
          >
             <Menu />
          
          </button>


          <span className="text-white font-semibold text-base leading-none">
            TaskFlow
          </span>
        </div>


        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          <Outlet />
        </main>

      </div>
    </div>
  )
}

export default AppLayout