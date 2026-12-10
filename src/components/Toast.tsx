import { useStore } from '../store'

export function Toast() {
  const { toast, undo } = useStore()
  return (
    <div id="toast" className={toast ? 'on' : ''} role="status">
      <span>{toast?.text}</span>
      {toast?.undo && <button onClick={undo}>Отменить</button>}
    </div>
  )
}
