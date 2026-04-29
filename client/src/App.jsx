import { AppProvider, useApp } from './store'
import Sidebar from './components/Sidebar'
import Dashboard from './components/Dashboard'
import LeenaView from './components/LeenaView'
import PriyaView from './components/PriyaView'
import RahulView from './components/RahulView'
import KavyaView from './components/KavyaView'
import ArjunView from './components/ArjunView'
import MayaView from './components/MayaView'
import GroupView from './components/GroupView'
import ChatDrawer from './components/ChatDrawer'
import Modals from './components/Modals'
import Toast from './components/Toast'

function Inner() {
  const { view, chatDrawerOpen } = useApp()
  return (
    <div className="flex h-full bg-bg">
      <Sidebar />
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {view === 'dashboard' && <Dashboard />}
        {view === 'leena'     && <LeenaView />}
        {view === 'priya'     && <PriyaView />}
        {view === 'rahul'     && <RahulView />}
        {view === 'kavya'     && <KavyaView />}
        {view === 'arjun'     && <ArjunView />}
        {view === 'maya'      && <MayaView />}
        {view === 'riya'      && <GroupView />}
      </main>
      {chatDrawerOpen && <ChatDrawer />}
      <Modals />
      <Toast />
    </div>
  )
}

export default function App() {
  return (
    <AppProvider>
      <Inner />
    </AppProvider>
  )
}
