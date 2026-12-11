import { useState } from 'react'
import { useMoney, useStore } from '../store'
import type { OverrideKey } from '../types'
import { Pencil } from './Pencil'

type Props = {
  label: string
  value: number
  /** Если задан — плитку можно поправить вручную карандашом */
  overrideKey?: OverrideKey
  big?: boolean
  sub?: string
  /** Свой формат суммы (по умолчанию — выбранная валюта) */
  format?: (v: number) => string
}

export function Kpi({ label, value, overrideKey, big, sub, format }: Props) {
  const { state, update } = useStore()
  const money = useMoney()
  const [editing, setEditing] = useState(false)
  const manual = overrideKey && state.overrides[overrideKey] != null

  return (
    <div className={`s${big ? ' big' : ''}`}>
      <span>{label}</span>
      {editing && overrideKey ? (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            const v = Number(new FormData(e.currentTarget).get('v'))
            update((d) => {
              d.overrides[overrideKey] = v
            }, 'Сохранено')
            setEditing(false)
          }}
        >
          <input name="v" type="number" defaultValue={Math.round(value)} autoFocus onBlur={() => setEditing(false)} />
        </form>
      ) : (
        <>
          <b>{(format ?? money)(value)}</b>
          {overrideKey && <Pencil label={label} onClick={() => setEditing(true)} />}
        </>
      )}
      {sub && <small>{sub}</small>}
      {manual && (
        <small>
          вписано вручную ·{' '}
          <button
            onClick={() =>
              update((d) => {
                delete d.overrides[overrideKey]
              })
            }
          >
            считать само
          </button>
        </small>
      )}
    </div>
  )
}
