// Camada de dados. Usa o Supabase quando as variáveis de ambiente existem;
// sem elas, roda em "modo demonstração" e salva tudo no navegador.
import { createClient } from '@supabase/supabase-js'
import { PERFIL_INICIAL, SECOES_INICIAIS, SUBTITULOS_INICIAIS } from '../data/seed.js'
import { comprimirImagem } from './imagem.js'

const SB_URL = import.meta.env.VITE_SUPABASE_URL
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = SB_URL && KEY ? createClient(SB_URL, KEY) : null
export const MODO_DEMO = !supabase

const BUCKET = 'portfolio'

const ordenar = (a, b) => (a.ordem ?? 0) - (b.ordem ?? 0)
const porData = (a, b) =>
  (a.ordem ?? 0) - (b.ordem ?? 0) || String(a.created_at).localeCompare(String(b.created_at))

function normalizarRegistro(r) {
  return {
    titulo: '',
    bimestre: null,
    disciplina: '',
    data_registro: null,
    texto: '',
    imagens: [],
    video_url: '',
    link_url: '',
    link_rotulo: '',
    codigo: '',
    linguagem: '',
    tecnologias: [],
    ordem: 0,
    ...r,
    imagens: Array.isArray(r?.imagens) ? r.imagens : [],
    tecnologias: Array.isArray(r?.tecnologias) ? r.tecnologias : [],
  }
}

// ---------------------------------------------------------------------
// Modo demonstração (localStorage)
// ---------------------------------------------------------------------
const LS = 'portfolio-demo-v1'

function lerDemo() {
  try {
    const salvo = JSON.parse(localStorage.getItem(LS))
    if (salvo?.perfil) return salvo
  } catch { /* ignora */ }
  return {
    perfil: { ...PERFIL_INICIAL, ...(import.meta.env.VITE_TESTE_CHEIO ? { foto_url: '/teste/a.jpg' } : {}) },
    secoes: SECOES_INICIAIS.map((s) => ({ ...s })),
    subtitulos: SUBTITULOS_INICIAIS.map((s) => ({ ...s })),
    registros: import.meta.env.VITE_TESTE_CHEIO ? registrosDeTeste() : [],
    logada: false,
  }
}

function gravarDemo(db) {
  try {
    localStorage.setItem(LS, JSON.stringify(db))
  } catch {
    throw new Error('O navegador ficou sem espaço para o modo demonstração. Conecte o Supabase para salvar imagens de verdade.')
  }
}

// Só no build de teste (VITE_TESTE_CHEIO=1): um projeto com imagens, para checar a página cheia.
function registrosDeTeste() {
  return [{
    id: 'teste-1', subtitulo_id: 'participacao-nas-aulas-1', titulo: 'Diário de Bordo, API de portfólio para estudantes',
    bimestre: 3, disciplina: 'Projeto de Back-end', data_registro: '2026-09-18',
    texto: 'API REST para estudantes guardarem projetos, com cadastro de usuário e CRUD de projetos. A modelagem tem Usuário, Projeto e Mídia, em PostgreSQL com Prisma.',
    imagens: [{ url: '/teste/b.jpg', legenda: 'Tela do projeto' }, { url: '/teste/c.jpg', legenda: 'Equipe testando a API' }],
    video_url: '', link_url: 'https://github.com/', link_rotulo: 'Ver o repositório', codigo: '', linguagem: '',
    tecnologias: ['Node.js', 'PostgreSQL'], ordem: 0, created_at: '2026-09-18T12:00:00Z', updated_at: '2026-09-18T12:00:00Z',
  }]
}

const uid = () =>
  (crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`)

const ouvintesDemo = new Set()

const demo = {
  async getPerfil() {
    return lerDemo().perfil
  },
  async savePerfil(dados) {
    const db = lerDemo()
    db.perfil = { ...db.perfil, ...dados, id: 1 }
    gravarDemo(db)
    return db.perfil
  },
  async listSecoes() {
    const db = lerDemo()
    return db.secoes.filter((s) => !s.oculta).sort(ordenar).map((s) => ({
      ...s,
      subtitulos: db.subtitulos.filter((t) => t.secao_id === s.id).sort(ordenar),
      total: db.registros.filter((r) =>
        db.subtitulos.some((t) => t.id === r.subtitulo_id && t.secao_id === s.id),
      ).length,
    }))
  },
  async saveSecao(dados) {
    const db = lerDemo()
    db.secoes = db.secoes.map((s) => (s.id === dados.id ? { ...s, ...dados } : s))
    gravarDemo(db)
  },
  async saveSubtitulo(dados) {
    const db = lerDemo()
    if (dados.id) {
      db.subtitulos = db.subtitulos.map((t) => (t.id === dados.id ? { ...t, ...dados } : t))
    } else {
      const ordem = Math.max(0, ...db.subtitulos.filter((t) => t.secao_id === dados.secao_id).map((t) => t.ordem)) + 1
      db.subtitulos.push({ dica: '', ...dados, id: uid(), ordem })
    }
    gravarDemo(db)
  },
  async deleteSubtitulo(id) {
    const db = lerDemo()
    db.subtitulos = db.subtitulos.filter((t) => t.id !== id)
    db.registros = db.registros.filter((r) => r.subtitulo_id !== id)
    gravarDemo(db)
  },
  async moverSubtitulo(id, direcao) {
    const db = lerDemo()
    const alvo = db.subtitulos.find((t) => t.id === id)
    const irmaos = db.subtitulos.filter((t) => t.secao_id === alvo.secao_id).sort(ordenar)
    const i = irmaos.findIndex((t) => t.id === id)
    const j = i + direcao
    if (j < 0 || j >= irmaos.length) return
    ;[irmaos[i].ordem, irmaos[j].ordem] = [irmaos[j].ordem, irmaos[i].ordem]
    if (irmaos[i].ordem === irmaos[j].ordem) irmaos[j].ordem += direcao
    gravarDemo(db)
  },
  async listRegistros(secaoId) {
    const db = lerDemo()
    const ids = new Set(db.subtitulos.filter((t) => t.secao_id === secaoId).map((t) => t.id))
    return db.registros.filter((r) => ids.has(r.subtitulo_id)).map(normalizarRegistro).sort(porData)
  },
  async saveRegistro(dados) {
    const db = lerDemo()
    const agora = new Date().toISOString()
    if (dados.id) {
      db.registros = db.registros.map((r) => (r.id === dados.id ? { ...r, ...dados, updated_at: agora } : r))
    } else {
      db.registros.push({ ...normalizarRegistro(dados), id: uid(), created_at: agora, updated_at: agora })
    }
    gravarDemo(db)
  },
  async deleteRegistro(id) {
    const db = lerDemo()
    db.registros = db.registros.filter((r) => r.id !== id)
    gravarDemo(db)
  },
  async uploadImagem(file) {
    const blob = await comprimirImagem(file, 1280, 0.78)
    return await new Promise((resolve, reject) => {
      const fr = new FileReader()
      fr.onload = () => resolve(fr.result)
      fr.onerror = reject
      fr.readAsDataURL(blob)
    })
  },
  async getSessao() {
    return lerDemo().logada ? { user: { email: 'demo@portfolio.local' }, admin: true } : null
  },
  async entrar() {
    const db = lerDemo()
    db.logada = true
    gravarDemo(db)
    ouvintesDemo.forEach((fn) => fn())
  },
  async trocarSenha() {
    throw new Error('No modo demonstração não existe senha.')
  },
  async sair() {
    const db = lerDemo()
    db.logada = false
    gravarDemo(db)
    ouvintesDemo.forEach((fn) => fn())
  },
  onAuth(fn) {
    ouvintesDemo.add(fn)
    return () => ouvintesDemo.delete(fn)
  },
}

// ---------------------------------------------------------------------
// Supabase
// ---------------------------------------------------------------------
function ok({ data, error }) {
  if (error) throw new Error(traduzirErro(error))
  return data
}

function traduzirErro(error) {
  const msg = error?.message || String(error)
  if (/row-level security|permission denied/i.test(msg))
    return 'Sem permissão para salvar. Confira se a sua conta foi liberada como administradora (veja o README).'
  if (/Invalid login credentials/i.test(msg)) return 'E-mail ou senha incorretos.'
  if (/Email not confirmed/i.test(msg)) return 'Confirme o e-mail antes de entrar.'
  return msg
}

const remoto = {
  async getPerfil() {
    return ok(await supabase.from('perfil').select('*').eq('id', 1).maybeSingle()) ?? { ...PERFIL_INICIAL }
  },
  async savePerfil(dados) {
    const { updated_at, ...resto } = dados
    return ok(await supabase.from('perfil').upsert({ ...resto, id: 1 }).select().single())
  },
  async listSecoes() {
    // partes ocultas (secoes.oculta) somem do site; o que tiver nelas fica guardado no banco
    const secoes = ok(await supabase.from('secoes').select('*').eq('oculta', false).order('ordem'))
    const subtitulos = ok(await supabase.from('subtitulos').select('*').order('ordem'))
    const registros = ok(await supabase.from('registros').select('id, subtitulo_id'))
    const secaoDoSub = Object.fromEntries(subtitulos.map((t) => [t.id, t.secao_id]))
    return secoes.map((s) => ({
      ...s,
      subtitulos: subtitulos.filter((t) => t.secao_id === s.id),
      total: registros.filter((r) => secaoDoSub[r.subtitulo_id] === s.id).length,
    }))
  },
  async saveSecao({ id, titulo, descricao }) {
    ok(await supabase.from('secoes').update({ titulo, descricao }).eq('id', id))
  },
  async saveSubtitulo({ id, secao_id, titulo, dica }) {
    if (id) {
      ok(await supabase.from('subtitulos').update({ titulo, dica }).eq('id', id))
    } else {
      const atuais = ok(await supabase.from('subtitulos').select('ordem').eq('secao_id', secao_id))
      const ordem = Math.max(0, ...atuais.map((t) => t.ordem)) + 1
      ok(await supabase.from('subtitulos').insert({ secao_id, titulo, dica: dica ?? '', ordem }))
    }
  },
  async deleteSubtitulo(id) {
    ok(await supabase.from('subtitulos').delete().eq('id', id))
  },
  async moverSubtitulo(id, direcao) {
    const alvo = ok(await supabase.from('subtitulos').select('*').eq('id', id).single())
    const irmaos = ok(await supabase.from('subtitulos').select('*').eq('secao_id', alvo.secao_id).order('ordem'))
    const i = irmaos.findIndex((t) => t.id === id)
    const j = i + direcao
    if (j < 0 || j >= irmaos.length) return
    let a = irmaos[j].ordem
    let b = irmaos[i].ordem
    if (a === b) a = b + direcao
    ok(await supabase.from('subtitulos').update({ ordem: a }).eq('id', irmaos[i].id))
    ok(await supabase.from('subtitulos').update({ ordem: b }).eq('id', irmaos[j].id))
  },
  async listRegistros(secaoId) {
    const subs = ok(await supabase.from('subtitulos').select('id').eq('secao_id', secaoId))
    if (!subs.length) return []
    const regs = ok(
      await supabase
        .from('registros')
        .select('*')
        .in('subtitulo_id', subs.map((s) => s.id))
        .order('ordem')
        .order('created_at'),
    )
    return regs.map(normalizarRegistro)
  },
  async saveRegistro(dados) {
    const { id, created_at, updated_at, ...campos } = dados
    if (id) ok(await supabase.from('registros').update(campos).eq('id', id))
    else ok(await supabase.from('registros').insert(campos))
  },
  async deleteRegistro(id) {
    ok(await supabase.from('registros').delete().eq('id', id))
  },
  // Duas versões de cada foto: a grande (1800px) e a de celular (720px, mesmo nome com -p).
  async uploadImagem(file) {
    const [grande, pequena] = await Promise.all([comprimirImagem(file, 1800, 0.82), comprimirImagem(file, 720, 0.8)])
    const base = `fotos/${uid()}`
    ok(await supabase.storage.from(BUCKET).upload(`${base}-p.jpg`, pequena, { contentType: 'image/jpeg', upsert: false }))
    ok(await supabase.storage.from(BUCKET).upload(`${base}.jpg`, grande, { contentType: 'image/jpeg', upsert: false }))
    return supabase.storage.from(BUCKET).getPublicUrl(`${base}.jpg`).data.publicUrl
  },
  async getSessao() {
    const { data } = await supabase.auth.getSession()
    const user = data.session?.user
    if (!user) return null
    const { data: adm } = await supabase.from('admins').select('user_id').eq('user_id', user.id).maybeSingle()
    return { user, admin: !!adm }
  },
  async entrar(email, senha) {
    ok(await supabase.auth.signInWithPassword({ email, password: senha }))
  },
  async trocarSenha(nova) {
    ok(await supabase.auth.updateUser({ password: nova }))
  },
  async sair() {
    await supabase.auth.signOut()
  },
  onAuth(fn) {
    const { data } = supabase.auth.onAuthStateChange(() => fn())
    return () => data.subscription.unsubscribe()
  },
}

export const api = MODO_DEMO ? demo : remoto
