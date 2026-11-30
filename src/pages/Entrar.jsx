import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, MODO_DEMO } from '../lib/api.js'
import { usePortfolio } from '../lib/contexto.jsx'
import Campo from '../components/Campo.jsx'

export default function Entrar() {
  const { sessao } = usePortfolio()

  return (
    <div className="pagina">
      <div className="wrap pagina__topo entrar">
        <p className="t-label muted">Área de edição</p>
        {sessao && !MODO_DEMO ? <TrocarSenha /> : <Login />}
      </div>
    </div>
  )
}

function Login() {
  const navegar = useNavigate()
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState('')

  async function entrar(e) {
    e.preventDefault()
    setEnviando(true)
    setErro('')
    try {
      await api.entrar(email.trim(), senha)
      navegar('/')
    } catch (err) {
      setErro(err.message)
    } finally {
      setEnviando(false)
    }
  }

  if (MODO_DEMO) {
    return (
      <>
        <h1>Entrar para editar o portfólio</h1>
        <p className="t-lead measure">
          Este endereço roda sem banco de dados. O que você escrever aqui fica salvo só neste navegador.
        </p>
        <div className="btn-row">
          <button className="btn btn--primary" type="button" onClick={async () => { await api.entrar(); navegar('/') }}>
            Entrar no modo demonstração
          </button>
        </div>
      </>
    )
  }

  return (
    <>
      <h1>Entrar para editar o portfólio</h1>
      <form className="form" onSubmit={entrar} noValidate>
        <Campo id="e-email" rotulo="E-mail" largo>
          <input id="e-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </Campo>
        <Campo id="e-senha" rotulo="Senha" largo>
          <input id="e-senha" type="password" autoComplete="current-password" value={senha} onChange={(e) => setSenha(e.target.value)} required />
        </Campo>
        <div className="btn-row"><button className="btn btn--primary" disabled={enviando}>{enviando ? 'Entrando' : 'Entrar para editar'}</button></div>
        <p className="form__status" role="status">{erro}</p>
      </form>
    </>
  )
}

function TrocarSenha() {
  const { notificar } = usePortfolio()
  const navegar = useNavigate()
  const [nova, setNova] = useState('')
  const [repetir, setRepetir] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState('')

  async function salvar(e) {
    e.preventDefault()
    if (nova.length < 8) return setErro('Use pelo menos 8 caracteres.')
    if (nova !== repetir) return setErro('As duas senhas não são iguais.')
    setEnviando(true)
    setErro('')
    try {
      await api.trocarSenha(nova)
      notificar('Senha alterada.')
      navegar('/')
    } catch (err) {
      setErro(err.message)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <>
      <h1>Trocar senha</h1>
      <p className="t-lead measure">Troque a senha provisória por uma que só você saiba.</p>
      <form className="form" onSubmit={salvar} noValidate>
        <Campo id="s-nova" rotulo="Nova senha, com 8 caracteres ou mais" largo>
          <input id="s-nova" type="password" autoComplete="new-password" value={nova} onChange={(e) => setNova(e.target.value)} required />
        </Campo>
        <Campo id="s-repetir" rotulo="A nova senha de novo" largo>
          <input id="s-repetir" type="password" autoComplete="new-password" value={repetir} onChange={(e) => setRepetir(e.target.value)} required />
        </Campo>
        <div className="btn-row"><button className="btn btn--primary" disabled={enviando}>{enviando ? 'Salvando' : 'Salvar a nova senha'}</button></div>
        <p className="form__status" role="status">{erro}</p>
      </form>
    </>
  )
}
