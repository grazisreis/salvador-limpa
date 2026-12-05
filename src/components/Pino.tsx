import type { ReactNode } from 'react'
import { PINO_PATH } from '../lib/pino'

/** Pino (gota) para uso em React, legenda e listas. */
export function Pino({
  cor,
  size = 14,
  conteudo,
  className,
}: {
  cor: string
  size?: number
  conteudo?: ReactNode
  className?: string
}) {
  const height = Math.round(size * (40 / 30))
  return (
    <svg
      viewBox="0 0 30 40"
      width={size}
      height={height}
      className={className}
      aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d={PINO_PATH}
        fill={cor}
        stroke="#ffffff"
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
      {conteudo ?? <circle cx="15" cy="15" r="4.6" fill="#ffffff" />}
    </svg>
  )
}
