import { useState } from 'react'
import Modal from './Modal.jsx'
import Campo from './Campo.jsx'
import EditorImagens from './EditorImagens.jsx'
import { api } from '../lib/api.js'
import { usePortfolio } from '../lib/contexto.jsx'
import { DISCIPLINAS_SUGERIDAS } from '../data/seed.js'

const VAZIO = {
  titulo: '',
  bimestre: null,
  disciplina: '',
  data_registro: '',
  texto: '',
  imagens: [],
  video_url: '',
  link_url: '',
  link_rotulo: '',
  codigo: '',
  linguagem: '',
  tecnologias: [],
}

export default function FormRegistro({ registro, subtitulo, bimestral, extrasAbertos, aoFechar, aoSalvar }) {
  const { notificar } = usePortfolio()
  const [d, setD] = useState(() => ({ ...VAZIO, ...registro, subtitulo_id: registro?.subtitulo_id ?? subtitulo.id }))
  const [tecTexto, setTecTexto] = useState((registro?.tecnologias ?? []).join(', '))
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState('')

  const temExtras = !!(d.video_url || d.link_url || d.codigo || (d.tecnologias ?? []).length)
  const muda = (campo) => (e) => setD((v) => ({ ...v, [campo]: e.target.value }))

  async function salvar(e) {
    e?.preventDefault()
    if (!d.titulo.trim() && !d.texto.trim() && !d.imagens.length) {
      setErro('Escreva um título ou um texto, ou adicione uma imagem.')
      return
    }
    setSalvando(true)
    setErro('')
    try {
      await api.saveRegistro({
        ...d,
        titulo: d.titulo.trim(),
        bimestre: d.bimestre ? Number(d.bimestre) : null,
        data_registro: d.data_registro || null,
        tecnologias: tecTexto.split(',').map((t) => t.trim()).filter(Boolean),
      })
      notificar(registro?.id ? 'Registro atualizado.' : 'Registro adicionado.')
      aoSalvar()
    } catch (err) {
      setErro(err.message)
    } finally {
      setSalvando(false)
    }
  }

  return (
    <Modal
      largo
      titulo={registro?.id ? 'Editar registro' : `Novo registro em ${subtitulo.titulo}`}
      aoFechar={aoFechar}
      rodape={
        <>
          <button type="submit" form="form-registro" className="btn btn--primary" disabled={salvando}>
            {salvando ? 'Salvando' : 'Salvar o registro'}
          </button>
          <button type="button" className="btn btn--secondary" onClick={aoFechar}>Cancelar</button>
          <p className="form__status" role="status">{erro}</p>
        </>
      }
    >
      <form id="form-registro" className="form" onSubmit={salvar} noValidate>
        {subtitulo.dica && <p className="t-small editor__dica">{subtitulo.dica}</p>}

        <Campo id="r-titulo" rotulo="Título" largo>
          <input id="r-titulo" value={d.titulo} onChange={muda('titulo')} />
        </Campo>

        {bimestral && (
          <Campo id="r-bimestre" rotulo="Bimestre">
            <select id="r-bimestre" value={d.bimestre ?? ''} onChange={muda('bimestre')}>
              <option value="">Sem bimestre</option>
              <option value="1">1º bimestre</option>
              <option value="2">2º bimestre</option>
              <option value="3">3º bimestre</option>
              <option value="4">4º bimestre</option>
            </select>
          </Campo>
        )}
        <Campo id="r-disciplina" rotulo="Disciplina ou unidade curricular">
          <input id="r-disciplina" list="lista-disciplinas" value={d.disciplina ?? ''} onChange={muda('disciplina')} />
          <datalist id="lista-disciplinas">
            {DISCIPLINAS_SUGERIDAS.map((x) => <option key={x} value={x} />)}
          </datalist>
        </Campo>
        <Campo id="r-data" rotulo="Data">
          <input id="r-data" type="date" value={d.data_registro ?? ''} onChange={muda('data_registro')} />
        </Campo>

        <Campo id="r-texto" rotulo="Texto (uma linha em branco começa outro parágrafo)" largo>
          <textarea id="r-texto" rows={10} value={d.texto ?? ''} onChange={muda('texto')} />
        </Campo>

        <div className="field field--full">
          <span className="field__rotulo">Imagens</span>
          <EditorImagens valor={d.imagens ?? []} aoMudar={(imagens) => setD((v) => ({ ...v, imagens }))} />
        </div>

        <details className="editor__extras field--full" open={extrasAbertos || temExtras}>
          <summary>Vídeo, link, código e tecnologias</summary>
          <div className="form">
            <Campo id="r-video" rotulo="Link do vídeo (YouTube, Google Drive ou Vimeo)" largo>
              <input id="r-video" type="url" value={d.video_url ?? ''} onChange={muda('video_url')} />
            </Campo>
            <Campo id="r-link" rotulo="Link do projeto (GitHub, relatório, apresentação)">
              <input id="r-link" type="url" value={d.link_url ?? ''} onChange={muda('link_url')} />
            </Campo>
            <Campo id="r-link-rotulo" rotulo="Texto do link (ex.: Ver o repositório)">
              <input id="r-link-rotulo" value={d.link_rotulo ?? ''} onChange={muda('link_rotulo')} />
            </Campo>
            <Campo id="r-tec" rotulo="Tecnologias, separadas por vírgula" largo>
              <input id="r-tec" value={tecTexto} onChange={(e) => setTecTexto(e.target.value)} />
            </Campo>
            <Campo id="r-linguagem" rotulo="Linguagem do código">
              <input id="r-linguagem" value={d.linguagem ?? ''} onChange={muda('linguagem')} />
            </Campo>
            <Campo id="r-codigo" rotulo="Trecho de código" largo>
              <textarea id="r-codigo" className="mono" rows={8} spellCheck={false} value={d.codigo ?? ''} onChange={muda('codigo')} />
            </Campo>
          </div>
        </details>
      </form>
    </Modal>
  )
}
