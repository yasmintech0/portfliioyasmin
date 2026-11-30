import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import FormPerfil from './FormPerfil.jsx'
import { api, MODO_DEMO } from '../lib/api.js'
import { usePortfolio } from '../lib/contexto.jsx'

// Só aparece para quem entrou na área de edição; visitantes nunca veem esta barra.
export default function BarraEdicao() {
  const { sessao } = usePortfolio()
  const navegar = useNavigate()
  const [perfilAberto, setPerfilAberto] = useState(false)
  if (!sessao) return null

  async function sair() {
    await api.sair()
    navegar('/')
  }

  return (
    <div className={`barra-edicao ground-inverse${sessao.admin ? '' : ' barra-edicao--alerta'}`} role="region" aria-label="Edição">
      <div className="wrap barra-edicao__linha">
        <span className="t-small">
          {sessao.admin
            ? MODO_DEMO
              ? 'Modo edição de demonstração: salva só neste navegador.'
              : 'Modo edição. O que você salvar aparece para todo mundo.'
            : 'Sua conta entrou, mas ainda não pode editar.'}
        </span>
        <span className="btn-row">
          {sessao.admin && <button className="btn btn--secondary" type="button" onClick={() => setPerfilAberto(true)}>Editar o perfil</button>}
          {!MODO_DEMO && <Link className="btn btn--secondary" to="/entrar">Trocar a senha</Link>}
          <button className="btn btn--secondary" type="button" onClick={sair}>Sair da edição</button>
        </span>
      </div>
      {perfilAberto && <FormPerfil aoFechar={() => setPerfilAberto(false)} />}
    </div>
  )
}
