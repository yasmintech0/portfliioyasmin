import { useState } from 'react'
import Galeria from './Galeria.jsx'
import Video from './Video.jsx'
import BlocoCodigo from './BlocoCodigo.jsx'
import TextoRico from './TextoRico.jsx'
import { formatarData, urlSegura } from '../lib/util.js'

export default function CartaoRegistro({ registro: r, nivel = 3, editando, aoEditar, aoExcluir }) {
  const [confirmar, setConfirmar] = useState(false)
  const link = urlSegura(r.link_url)
  const Titulo = `h${nivel}`
  const meta = [r.disciplina, r.data_registro ? formatarData(r.data_registro) : null].filter(Boolean).join(' · ')

  return (
    <article className="card registro m-nolift">
      {meta && <p className="t-label muted">{meta}</p>}
      {r.titulo && <Titulo className="registro__titulo">{r.titulo}</Titulo>}
      {r.texto && <TextoRico texto={r.texto} />}
      {r.imagens.length > 0 && <Galeria imagens={r.imagens} titulo={r.titulo} />}
      {r.video_url && <Video url={r.video_url} titulo={r.titulo} />}
      {r.codigo && <BlocoCodigo codigo={r.codigo} linguagem={r.linguagem} />}

      {(r.tecnologias.length > 0 || link) && (
        <div className="registro__pe">
          {r.tecnologias.length > 0 && (
            <p className="t-small muted">Feito com {r.tecnologias.join(', ')}</p>
          )}
          {link && (
            <a className="link" href={link} target="_blank" rel="noreferrer">
              {r.link_rotulo || 'Abrir o link do projeto'}
            </a>
          )}
        </div>
      )}

      {editando && (
        <div className="btn-row registro__edicao">
          {confirmar ? (
            <>
              <button className="btn btn--secondary perigo" type="button" onClick={aoExcluir}>Apagar de vez</button>
              <button className="btn btn--secondary" type="button" onClick={() => setConfirmar(false)}>Manter o registro</button>
            </>
          ) : (
            <>
              <button className="btn btn--secondary" type="button" onClick={aoEditar}>Editar registro</button>
              <button className="btn btn--secondary perigo" type="button" onClick={() => setConfirmar(true)}>Apagar registro</button>
            </>
          )}
        </div>
      )}
    </article>
  )
}
