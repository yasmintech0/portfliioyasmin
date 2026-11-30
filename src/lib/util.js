// Palavras do menu (uma palavra por seção, como pede o nav-centre)
export const PALAVRA_MENU = {
  'quem-sou-eu': 'Sobre',
  'fundamentos-teoricos': 'Teoria',
  'participacao-nas-aulas': 'Aulas',
  'aprendizados-para-a-vida': 'Aprendizados',
}

// a parte com fotos e registros do ano; é para onde levam o botão principal e a faixa escura
export const SECAO_DESTAQUE = 'participacao-nas-aulas'
export const ROTA_PROJETOS = `/secao/${SECAO_DESTAQUE}`
export const ACAO_PRINCIPAL = 'Ver as atividades'

// "Yasmin Alves do Rego Silva" -> "Yasmin Silva" (ou o apelido, se ela preencher)
export function nomeCurto(perfil) {
  if (perfil?.apelido?.trim()) return perfil.apelido.trim()
  const partes = (perfil?.nome || '').trim().split(/\s+/).filter(Boolean)
  if (partes.length < 2) return partes[0] || ''
  return `${partes[0]} ${partes[partes.length - 1]}`
}

export function formatarData(iso) {
  if (!iso) return ''
  const [a, m, d] = String(iso).slice(0, 10).split('-')
  if (!a || !m || !d) return ''
  const meses = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']
  return `${Number(d)} ${meses[Number(m) - 1]} ${a}`
}

export function plural(n, um, varios) {
  return `${n} ${n === 1 ? um : varios}`
}

export function resumo(texto = '', max = 220) {
  const limpo = texto.replace(/\s+/g, ' ').trim()
  if (limpo.length <= max) return limpo
  return `${limpo.slice(0, limpo.lastIndexOf(' ', max))}…`
}

// Converte links de YouTube, Google Drive e Vimeo em endereço de incorporação.
export function embedDeVideo(url = '') {
  const u = url.trim()
  if (!u) return null
  let m = u.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})/)
  if (m) return { tipo: 'iframe', src: `https://www.youtube.com/embed/${m[1]}` }
  m = u.match(/drive\.google\.com\/file\/d\/([\w-]+)/)
  if (m) return { tipo: 'iframe', src: `https://drive.google.com/file/d/${m[1]}/preview` }
  m = u.match(/vimeo\.com\/(\d+)/)
  if (m) return { tipo: 'iframe', src: `https://player.vimeo.com/video/${m[1]}` }
  if (/\.(mp4|webm|ogg)(\?|$)/i.test(u)) return { tipo: 'video', src: u }
  return { tipo: 'link', src: u }
}

export function urlSegura(url = '') {
  const u = url.trim()
  if (!u) return ''
  if (/^https?:\/\//i.test(u)) return u
  if (/^[\w.-]+\.[a-z]{2,}/i.test(u)) return `https://${u}`
  return ''
}

// srcset para as fotos enviadas pelo site (pasta fotos/ do bucket, que tem a versão -p de 720px).
// Fotos antigas ou de fora ficam só com o src.
export function fontes(url = '', sizes = '100vw') {
  if (!/\/(portfolio\/fotos|teste)\/[^/]+\.jpg$/.test(url)) return { src: url }
  return { src: url, srcSet: `${url.replace(/\.jpg$/, '-p.jpg')} 720w, ${url} 1800w`, sizes }
}
