import { cn } from '../lib/utils'

type Tema = 'claro' | 'escuro'

const CORES: Record<
  Tema,
  { fundo: string; sol: string; onda1: string; onda2: string; folha: string }
> = {
  // Marca colorida para fundos claros
  claro: {
    fundo: '#004d9f',
    sol: '#f9b230',
    onda1: '#ffffff',
    onda2: '#2abeec',
    folha: '#6acc95',
  },
  // Marca para fundos escuros (cabeçalho e rodapé)
  escuro: {
    fundo: '#ffffff',
    sol: '#f9b230',
    onda1: '#004d9f',
    onda2: '#2abeec',
    folha: '#08a89a',
  },
}

/**
 * Marca do Salvador Limpa: sol, ondas e folha dentro de um selo arredondado.
 * É uma marca própria do projeto, não a logo oficial de qualquer instituição.
 */
export function IconeSL({
  className,
  tema = 'claro',
}: {
  className?: string
  tema?: Tema
}) {
  const cores = CORES[tema]
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      role="img"
      aria-label="Salvador Limpa"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect width="64" height="64" rx="18" fill={cores.fundo} />
      <circle cx="31" cy="23" r="8" fill={cores.sol} />
      <path d="M43 13c6-2 10 2 9 8-6 1-10-2-9-8Z" fill={cores.folha} />
      <path
        d="M8 39c5-5 11-5 16 0s11 5 16 0 11-5 16 0"
        stroke={cores.onda1}
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M8 48c5-5 11-5 16 0s11 5 16 0 11-5 16 0"
        stroke={cores.onda2}
        strokeWidth="3.2"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function MarcaSL({
  compacta = false,
  tema = 'claro',
  className,
}: {
  compacta?: boolean
  tema?: Tema
  className?: string
}) {
  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <IconeSL
        tema={tema}
        className={cn('shrink-0', compacta ? 'size-12' : 'size-12')}
      />
      <div className="min-w-0">
        <p
          className={cn(
            'truncate font-display font-extrabold uppercase leading-none tracking-[0.03em]',
            compacta ? 'text-[14px]' : 'text-[16px]',
            tema === 'escuro' ? 'text-white' : 'text-mangue',
          )}
        >
          Salvador Limpa
        </p>
        <p
          className={cn(
            'mt-1 truncate text-[8px] font-bold uppercase tracking-[0.2em]',
            compacta ? 'hidden sm:block' : '',
            tema === 'escuro' ? 'text-white/65' : 'text-muted',
          )}
        >
          Limpeza urbana
        </p>
      </div>
    </div>
  )
}
