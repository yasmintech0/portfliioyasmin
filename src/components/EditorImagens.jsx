import { useRef, useState } from 'react'
import { Reorder, useDragControls } from 'motion/react'
import { api } from '../lib/api.js'

// Imagens de um registro. valor = [{ url, legenda }]; a "legenda" é a descrição para leitores de tela.
// Formas de incluir: botão, arrastar arquivos do computador para a área, ou colar (Ctrl+V).
// Para mudar a ordem: arrastar pela alça ⠿ (mouse ou dedo) ou usar as setas. A primeira é a capa.
export default function EditorImagens({ valor, aoMudar }) {
  const entrada = useRef(null)
  const [enviando, setEnviando] = useState(0)
  const [erro, setErro] = useState('')
  const [sobre, setSobre] = useState(false)

  async function enviar(arquivos) {
    const imagens = [...arquivos].filter((f) => f.type.startsWith('image/'))
    if (!imagens.length) {
      setErro('Só dá para incluir arquivos de imagem.')
      return
    }
    setErro('')
    setEnviando(imagens.length)
    const novas = []
    for (const f of imagens) {
      try {
        novas.push({ url: await api.uploadImagem(f), legenda: '' })
      } catch (err) {
        setErro(err.message)
      }
      setEnviando((n) => n - 1)
    }
    aoMudar([...valor, ...novas])
  }

  function escolher(e) {
    const arquivos = e.target.files
    if (arquivos?.length) enviar(arquivos)
    e.target.value = ''
  }

  function soltar(e) {
    e.preventDefault()
    setSobre(false)
    if (e.dataTransfer.files?.length) enviar(e.dataTransfer.files)
  }

  function colar(e) {
    const arquivos = [...(e.clipboardData?.files ?? [])]
    if (arquivos.length) {
      e.preventDefault()
      enviar(arquivos)
    }
  }

  const atualizar = (url, campos) => aoMudar(valor.map((img) => (img.url === url ? { ...img, ...campos } : img)))
  const remover = (url) => aoMudar(valor.filter((img) => img.url !== url))
  const mover = (i, d) => {
    const j = i + d
    if (j < 0 || j >= valor.length) return
    const copia = [...valor]
    ;[copia[i], copia[j]] = [copia[j], copia[i]]
    aoMudar(copia)
  }

  return (
    <div className="editor-imagens stack-4" onPaste={colar}>
      <div
        className={`editor-imagens__area${sobre ? ' is-sobre' : ''}`}
        onDragOver={(e) => { if (e.dataTransfer.types.includes('Files')) { e.preventDefault(); setSobre(true) } }}
        onDragLeave={() => setSobre(false)}
        onDrop={soltar}
      >
        <p className="t-small">
          {enviando > 0
            ? `Enviando ${enviando} ${enviando === 1 ? 'imagem' : 'imagens'}…`
            : 'Arraste imagens do computador para cá, cole com Ctrl+V ou use o botão.'}
        </p>
        <button type="button" className="btn btn--secondary" onClick={() => entrada.current?.click()} disabled={enviando > 0}>
          Escolher imagens
        </button>
        <input ref={entrada} type="file" accept="image/*" multiple hidden onChange={escolher} />
      </div>

      {valor.length > 1 && <p className="t-small muted">Arraste pela alça ⠿ para mudar a ordem. A primeira imagem é a capa do registro.</p>}

      {valor.length > 0 && (
        <Reorder.Group axis="y" values={valor} onReorder={aoMudar} className="editor-imagens__lista">
          {valor.map((img, i) => (
            <ItemImagem
              key={img.url}
              img={img}
              i={i}
              total={valor.length}
              aoAtualizar={atualizar}
              aoRemover={remover}
              aoMover={mover}
            />
          ))}
        </Reorder.Group>
      )}

      {erro && <p className="field__error">{erro}</p>}
    </div>
  )
}

function ItemImagem({ img, i, total, aoAtualizar, aoRemover, aoMover }) {
  const controles = useDragControls()
  return (
    <Reorder.Item
      value={img}
      dragListener={false}
      dragControls={controles}
      className="editor-imagens__item"
      whileDrag={{ scale: 1.02, boxShadow: '0 12px 32px rgba(59, 10, 34, 0.25)', zIndex: 2 }}
    >
      <button
        type="button"
        className="editor-imagens__alca"
        aria-label={`Arrastar a imagem ${i + 1} para outra posição`}
        onPointerDown={(e) => { e.preventDefault(); controles.start(e) }}
      >
        ⠿
      </button>
      <div className="editor-imagens__miniatura">
        <img src={img.url} alt="" draggable={false} />
        {i === 0 && <span className="editor-imagens__capa">Capa</span>}
      </div>
      <div className="field">
        <label htmlFor={`img-${i}`}>O que a imagem mostra</label>
        <input id={`img-${i}`} value={img.legenda ?? ''} onChange={(e) => aoAtualizar(img.url, { legenda: e.target.value })} />
        <div className="btn-row">
          <button type="button" className="btn btn--secondary" onClick={() => aoMover(i, -1)} disabled={i === 0} aria-label="Mover a imagem para cima">↑</button>
          <button type="button" className="btn btn--secondary" onClick={() => aoMover(i, 1)} disabled={i === total - 1} aria-label="Mover a imagem para baixo">↓</button>
          <button type="button" className="btn btn--secondary perigo" onClick={() => aoRemover(img.url)}>Remover a imagem</button>
        </div>
      </div>
    </Reorder.Item>
  )
}
