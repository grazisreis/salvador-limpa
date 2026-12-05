import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
} from 'react'
import { useEffect } from 'react'
import type { LucideIcon } from 'lucide-react'
import { ChevronDown, X } from 'lucide-react'
import { cn } from '../lib/utils'

/* ----------------------------- Botão ----------------------------- */

type Variante =
  | 'primary'
  | 'secondary'
  | 'ghost'
  | 'danger'
  | 'ocean'
  | 'soft'
  | 'light'
type Tamanho = 'sm' | 'md' | 'lg'

const variantes: Record<Variante, string> = {
  primary: 'bg-mangue text-white hover:bg-mangue-600',
  secondary:
    'bg-surface text-ink ring-1 ring-line hover:bg-paper hover:ring-mangue/30',
  ghost: 'text-muted hover:bg-line/40 hover:text-ink',
  danger: 'bg-clay text-white hover:bg-clay/90',
  ocean: 'bg-ocean text-white hover:bg-ocean/90',
  soft: 'bg-mangue/10 text-mangue hover:bg-mangue/15',
  light: 'bg-white text-mangue hover:bg-paper',
}

const tamanhos: Record<Tamanho, string> = {
  sm: 'h-10 px-3 text-[13px]',
  md: 'h-11 px-4 text-sm sm:h-10',
  lg: 'h-12 px-5 text-[15px]',
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variante
  size?: Tamanho
}

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-md font-bold transition duration-150 ease-out active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 disabled:active:scale-100',
        variantes[variant],
        tamanhos[size],
        className,
      )}
      {...props}
    />
  )
}

/* ----------------------------- Badge ----------------------------- */

export function Badge({
  children,
  className,
  icon: Icon,
  dot,
}: {
  children: ReactNode
  className?: string
  icon?: LucideIcon
  dot?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 text-xs font-semibold',
        className,
      )}
    >
      {dot ? (
        <span className={cn('size-1.5 shrink-0 rounded-full', dot)} aria-hidden />
      ) : null}
      {Icon ? <Icon className="size-3.5" aria-hidden /> : null}
      {children}
    </span>
  )
}

/* ----------------------------- Card ------------------------------ */

export function Card({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <div className={cn('rounded-lg border border-line bg-surface shadow-[0_1px_2px_rgba(14,42,58,0.04)]', className)}>
      {children}
    </div>
  )
}

/* ---------------------------- Cabeçalho -------------------------- */

export function PageHeader({
  eyebrow,
  titulo,
  descricao,
  acao,
}: {
  eyebrow?: string
  titulo: string
  descricao?: string
  acao?: ReactNode
}) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow ? (
          <p className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-mangue">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="font-display text-[26px] font-extrabold leading-tight tracking-tight text-ink sm:text-[32px]">
          {titulo}
        </h1>
        {descricao ? (
          <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-muted">
            {descricao}
          </p>
        ) : null}
      </div>
      {acao ? <div className="shrink-0">{acao}</div> : null}
    </div>
  )
}

/* ----------------------------- Campos ---------------------------- */

export function Field({
  label,
  hint,
  required,
  children,
}: {
  label: string
  hint?: string
  required?: boolean
  children: ReactNode
}) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-center gap-1 text-[13px] font-semibold text-ink">
        {label}
        {required ? (
          <span className="text-clay" aria-hidden>
            *
          </span>
        ) : null}
      </span>
      {children}
      {hint ? <span className="mt-1 block text-xs text-muted">{hint}</span> : null}
    </label>
  )
}

export function Input({
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        'h-11 w-full rounded-md border border-line bg-surface px-3 text-base text-ink transition placeholder:text-muted/70 focus:border-mangue focus:ring-1 focus:ring-mangue sm:text-sm',
        className,
      )}
      {...props}
    />
  )
}

export function Select({
  className,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="relative">
      <select
        className={cn(
          'h-11 w-full appearance-none rounded-md border border-line bg-surface px-3 pr-9 text-base font-medium text-ink transition focus:border-mangue focus:ring-1 focus:ring-mangue sm:text-sm',
          className,
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted"
        aria-hidden
      />
    </div>
  )
}

/* ---------------------------- Progresso -------------------------- */

export function Progress({
  valor,
  className,
  barraClassName,
}: {
  valor: number
  className?: string
  barraClassName?: string
}) {
  return (
    <div className={cn('h-1.5 w-full overflow-hidden rounded-full bg-line', className)}>
      <div
        className={cn('h-full rounded-full bg-mangue transition-all', barraClassName)}
        style={{ width: `${Math.min(100, Math.max(0, valor))}%` }}
      />
    </div>
  )
}

/* ----------------------------- Métrica --------------------------- */

export function Metric({
  label,
  value,
  hint,
  className,
}: {
  label: string
  value: string | number
  hint?: string
  className?: string
}) {
  return (
    <div className={cn('px-4 py-3', className)}>
      <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
        {label}
      </p>
      <p className="mt-1 font-display text-[26px] font-extrabold leading-none text-ink">
        {value}
      </p>
      {hint ? <p className="mt-1 text-[11px] text-muted">{hint}</p> : null}
    </div>
  )
}

/* ----------------------------- Modal ----------------------------- */

const larguras = {
  sm: 'sm:max-w-md',
  md: 'sm:max-w-lg',
  lg: 'sm:max-w-2xl',
}

export function Modal({
  open,
  onClose,
  titulo,
  children,
  footer,
  size = 'md',
}: {
  open: boolean
  onClose: () => void
  titulo: string
  children: ReactNode
  footer?: ReactNode
  size?: keyof typeof larguras
}) {
  useEffect(() => {
    if (!open) return
    const aoTeclar = (evento: KeyboardEvent) => {
      if (evento.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', aoTeclar)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', aoTeclar)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[1200] flex items-end justify-center bg-ink/40 p-0 backdrop-blur-[2px] sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={titulo}
      onMouseDown={(evento) => {
        if (evento.target === evento.currentTarget) onClose()
      }}
    >
      <div
        className={cn(
          'animate-sheet pb-safe flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-2xl border border-line bg-surface shadow-xl sm:rounded-xl',
          larguras[size],
        )}
      >
        <div className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-line sm:hidden" />
        <div className="flex items-start justify-between gap-4 px-5 pb-3 pt-3 sm:pt-5">
          <h2 className="font-display text-lg font-extrabold leading-tight text-ink">
            {titulo}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="grid size-8 shrink-0 place-items-center rounded-md text-muted transition hover:bg-line/50 hover:text-ink"
            aria-label="Fechar"
          >
            <X className="size-4" aria-hidden />
          </button>
        </div>
        <div className="overflow-y-auto px-5 pb-5">{children}</div>
        {footer ? (
          <div className="border-t border-line bg-paper/60 px-5 py-3">{footer}</div>
        ) : null}
      </div>
    </div>
  )
}

/* --------------------------- Vazio ------------------------------- */

export function EmptyState({
  icon: Icon,
  titulo,
  descricao,
  acao,
}: {
  icon: LucideIcon
  titulo: string
  descricao: string
  acao?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-line bg-surface/60 px-6 py-14 text-center">
      <span className="grid size-12 place-items-center rounded-lg bg-paper text-muted">
        <Icon className="size-6" aria-hidden />
      </span>
      <h3 className="mt-4 font-display text-base font-extrabold text-ink">{titulo}</h3>
      <p className="mt-1 max-w-sm text-sm leading-relaxed text-muted">{descricao}</p>
      {acao ? <div className="mt-5">{acao}</div> : null}
    </div>
  )
}
