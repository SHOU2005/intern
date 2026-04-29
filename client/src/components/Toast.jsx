import { useApp } from '../store'

export default function Toast() {
  const { toast } = useApp()

  const typeStyle = {
    success: 'bg-green/10 border-green/25 text-green',
    error:   'bg-red/10 border-red/25 text-red',
    info:    'bg-card2 border-bdr text-tx',
  }

  const style = typeStyle[toast?.type] || typeStyle.info

  return (
    <div
      className={`fixed bottom-5 right-5 border text-xs px-4 py-2.5 rounded-xl z-50 transition-all duration-300 pointer-events-none max-w-[300px] ${style} ${
        toast ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
      }`}
    >
      {toast?.msg || ''}
    </div>
  )
}
