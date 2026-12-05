/** Forma de gota (teardrop) usada como pin no mapa e na legenda. */
export const PINO_PATH =
  'M15 1C7.3 1 1 7.3 1 15c0 10 14 24 14 24s14-14 14-24C29 7.3 22.7 1 15 1Z'

/** Pino em SVG (string HTML) para marcadores do Leaflet. */
export function pinoSvg(
  cor: string,
  conteudo = '<circle cx="15" cy="15" r="4.6" fill="#ffffff"/>',
) {
  return `<svg class="sl-pin__svg" viewBox="0 0 30 40" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="${PINO_PATH}" fill="${cor}" stroke="#ffffff" stroke-width="1.6" stroke-linejoin="round"/>${conteudo}</svg>`
}
