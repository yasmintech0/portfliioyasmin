import { usePortfolio } from '../lib/contexto.jsx'
import { fontes } from '../lib/util.js'

export default function FichaPerfil({ editando, aoEditar }) {
  const { perfil: p } = usePortfolio()
  if (!p) return null

  const itens = [
    ['Nome', p.nome],
    ['Série e turma', [p.serie, p.turma].filter(Boolean).join(' ')],
    ['Curso', p.curso],
    ['Itinerário formativo', p.itinerario],
    ['Ano letivo', p.ano_letivo],
    ['Escola', p.escola],
  ].filter(([, v]) => v)

  return (
    <section className="subtitulo" id="identificacao" aria-labelledby="identificacao-h">
      <h2 id="identificacao-h">Identificação</h2>
      <div className={`ficha grid grid--top${p.foto_url ? '' : ' ficha--sem-foto'}`}>
        <dl className={`ficha__dados ${p.foto_url ? 'span-7' : 'span-12'}`}>
          {itens.map(([k, v]) => (
            <div key={k}>
              <dt className="t-label muted">{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        {p.foto_url && (
          <div className="frame frame--photo ficha__foto span-4 start-9">
            <img className="frame__img" {...fontes(p.foto_url, '(max-width: 1023px) 100vw, 410px')} alt={`Foto de ${p.nome}`} />
          </div>
        )}
      </div>
      {editando && (
        <div className="btn-row">
          <button className="btn btn--secondary" type="button" onClick={aoEditar}>Editar identificação e foto</button>
        </div>
      )}
    </section>
  )
}
