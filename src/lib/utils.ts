export function cn(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(' ')
}

export function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export function save(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* armazenamento cheio ou indisponível: segue sem persistir */
  }
}

export function uid() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36)
}

export function gerarProtocolo(existentes: string[]): string {
  const ano = new Date().getFullYear()
  let numero = 0
  let protocolo = ''
  do {
    numero = 1000 + Math.floor(Math.random() * 9000)
    protocolo = `#SSA-${ano}-${numero}`
  } while (existentes.includes(protocolo))
  return protocolo
}

const dataCurta = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: 'short',
})

const dataHora = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
})

export function formatData(iso: string) {
  return dataCurta.format(new Date(iso)).replace('.', '')
}

export function formatDataHora(iso: string) {
  return dataHora.format(new Date(iso)).replace(',', ' ·')
}

export function diasEntre(inicio: string, fim: string) {
  const ms = new Date(fim).getTime() - new Date(inicio).getTime()
  return Math.max(0, ms / 86_400_000)
}

export function formatNumero(valor: number) {
  return new Intl.NumberFormat('pt-BR').format(valor)
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const img = new Image()
      img.onload = () => {
        const max = 900
        const escala = Math.min(1, max / Math.max(img.width, img.height))
        const canvas = document.createElement('canvas')
        canvas.width = Math.max(1, Math.round(img.width * escala))
        canvas.height = Math.max(1, Math.round(img.height * escala))
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          resolve(String(reader.result))
          return
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', 0.72))
      }
      img.onerror = () => resolve(String(reader.result))
      img.src = String(reader.result)
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

