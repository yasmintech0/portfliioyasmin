import { Link } from 'react-router-dom'

export default function NaoEncontrada() {
  return (
    <div className="pagina">
      <div className="wrap pagina__topo">
        <p className="t-label muted">Erro 404</p>
        <h1>Página não encontrada</h1>
        <p className="t-lead">Este endereço não existe no portfólio.</p>
        <div className="btn-row"><Link className="btn btn--secondary" to="/">Voltar para o início</Link></div>
      </div>
    </div>
  )
}
