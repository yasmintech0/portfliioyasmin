import { Link } from 'react-router-dom'
import { Revela } from '../lib/animacao.jsx'
import { usePortfolio } from '../lib/contexto.jsx'
import { ACAO_PRINCIPAL, ROTA_PROJETOS, nomeCurto, urlSegura } from '../lib/util.js'

const SETA = (
  <svg className="m-arrow" viewBox="0 0 12 12" aria-hidden="true">
    <path className="m-arrow__stem" d="M1 6h8" />
    <path className="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5" />
  </svg>
)

// footer.closing (footer-dark): linha 1 o fechamento close-type, linha 2 os links e a linha legal.
export default function Rodape() {
  const { perfil, secoes, sessao } = usePortfolio()
  const ano = perfil?.ano_letivo || new Date().getFullYear()
  const nome = nomeCurto(perfil)
  const metade = Math.ceil(secoes.length / 2)
  const contatos = [
    perfil?.email && { href: `mailto:${perfil.email}`, rotulo: 'E-mail' },
    urlSegura(perfil?.github_url) && { href: urlSegura(perfil.github_url), rotulo: 'GitHub', fora: true },
    urlSegura(perfil?.linkedin_url) && { href: urlSegura(perfil.linkedin_url), rotulo: 'LinkedIn', fora: true },
  ].filter(Boolean)

  return (
    <footer className="footer closing footer--dark ground-inverse g2m" id="contato" aria-labelledby="close-h">
      <div className="wrap">
        <Revela className="closing__cta close--type">
          <div className="section-head">
            <h2 id="close-h">Registros do {perfil?.serie || '3º ano'}{perfil?.turma ? ` ${perfil.turma}` : ''} em {ano}</h2>
          </div>
          <Link className="btn btn--primary btn--xl btn--wide" to={ROTA_PROJETOS}>{ACAO_PRINCIPAL}{SETA}</Link>
        </Revela>

        <div className="closing__links">
          <div className="grid">
            <div className="span-4 stack-4">
              <Link className="nav__logo footer__mark" to="/">
                <span className="mark" data-mark="ring" aria-hidden="true" />
                {nome}
              </Link>
              <p className="footer__lede">
                {[perfil?.curso, perfil?.itinerario].filter(Boolean).join(', ')}
              </p>
            </div>
            <div className="span-3 start-5 footer__col">
              <h3>Portfólio</h3>
              <ul>
                {secoes.slice(0, metade).map((s) => (
                  <li key={s.id}><Link to={`/secao/${s.id}`}>{s.titulo}</Link></li>
                ))}
              </ul>
            </div>
            <div className="span-3 footer__col">
              <h3>Continuação</h3>
              <ul>
                {secoes.slice(metade).map((s) => (
                  <li key={s.id}><Link to={`/secao/${s.id}`}>{s.titulo}</Link></li>
                ))}
              </ul>
            </div>
            <div className="span-2 footer__col">
              <h3>{contatos.length ? 'Contato' : 'Página'}</h3>
              <ul>
                {contatos.map((c) => (
                  <li key={c.rotulo}>
                    <a href={c.href} {...(c.fora ? { target: '_blank', rel: 'noreferrer' } : {})}>{c.rotulo}</a>
                  </li>
                ))}
                <li><Link to="/">Início</Link></li>
                {!sessao && <li><Link to="/entrar">Área de edição</Link></li>}
              </ul>
            </div>
          </div>
          <div className="footer__legal">
            <span>&copy; {ano} {nome} &nbsp; {perfil?.escola}</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
