import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { usePortfolio } from '../lib/contexto.jsx'
import { ACAO_PRINCIPAL, PALAVRA_MENU, ROTA_PROJETOS, nomeCurto } from '../lib/util.js'

const BARRAS = <path d="M2 5h14M2 13h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
const XIS = <path d="M4 4l10 10M14 4L4 14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />

// nav-centre: a marca na linha da esquerda, as palavras no meio, a ação principal na linha da direita.
// No celular vira a folha de tela cheia do kit (.nav.is-open).
export default function Cabecalho() {
  const { perfil, secoes } = usePortfolio()
  const [aberto, setAberto] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => setAberto(false), [pathname])
  useEffect(() => {
    document.body.classList.toggle('nav-locked', aberto)
    const esc = (e) => e.key === 'Escape' && setAberto(false)
    document.addEventListener('keydown', esc)
    return () => document.removeEventListener('keydown', esc)
  }, [aberto])

  const palavras = secoes.filter((s) => PALAVRA_MENU[s.id])

  return (
    <header className={`nav nav--centre${aberto ? ' is-open' : ''}`}>
      <div className="wrap nav__bar">
        <a className="skip-link" href="#top">Pular para o conteúdo</a>
        <Link className="nav__logo" to="/">
          <span className="mark" data-mark="ring" aria-hidden="true" />
          {nomeCurto(perfil) || 'Portfólio'}
        </Link>
        <nav className="nav__links" aria-label="Principal">
          {palavras.map((s) => (
            <div className="nav__item" key={s.id}>
              <NavLink className="nav__link" to={`/secao/${s.id}`}>
                {PALAVRA_MENU[s.id]}
              </NavLink>
            </div>
          ))}
          <div className="nav__item">
            <Link className="nav__link" to="/#partes">Partes</Link>
          </div>
        </nav>
        <div className="nav__actions">
          <Link className="btn btn--primary" to={ROTA_PROJETOS}>{ACAO_PRINCIPAL}</Link>
        </div>
        <button
          className="nav__toggle"
          type="button"
          aria-expanded={aberto}
          aria-label="Menu"
          onClick={() => setAberto((v) => !v)}
        >
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">{aberto ? XIS : BARRAS}</svg>
        </button>
      </div>
    </header>
  )
}
