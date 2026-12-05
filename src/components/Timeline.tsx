import { STATUS } from '../lib/catalog'
import type { EventoHistorico } from '../types'
import { cn, formatDataHora } from '../lib/utils'

export function Timeline({ eventos }: { eventos: EventoHistorico[] }) {
  return (
    <ol>
      {eventos.map((evento, indice) => {
        const status = STATUS[evento.status]
        const ultimo = indice === eventos.length - 1
        return (
          <li key={`${evento.em}-${indice}`} className="flex gap-3">
            <div className="flex flex-col items-center">
              <span
                className={cn(
                  'mt-1 size-2.5 shrink-0 rounded-full ring-4 ring-surface',
                  status.dot,
                )}
              />
              {!ultimo ? <span className="my-1 w-px flex-1 bg-line" /> : null}
            </div>
            <div className={cn('min-w-0', ultimo ? 'pb-0' : 'pb-3.5')}>
              <p className="text-xs font-semibold leading-snug text-ink">
                {evento.titulo}
              </p>
              <p className="mt-0.5 text-[10px] text-muted">
                {formatDataHora(evento.em)}
              </p>
              {evento.nota ? (
                <p className="mt-0.5 text-[11px] leading-relaxed text-muted">
                  {evento.nota}
                </p>
              ) : null}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
