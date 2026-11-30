import { useCallback, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { fontes } from '../lib/util.js'

// Fotos do registro numa proporção só (4:3). Sem legenda embaixo: o texto dela vira o alt da imagem.
export default function Galeria({ imagens, titulo }) {
  const [aberta, setAberta] = useState(null)
  const fechar = useCallback(() => setAberta(null), [])
  const passo = useCallback(
    (d) => setAberta((i) => (i === null ? i : (i + d + imagens.length) % imagens.length)),
    [imagens.length],
  )

  useEffect(() => {
    if (aberta === null) return
    const tecla = (e) => {
      if (e.key === 'Escape') fechar()
      if (e.key === 'ArrowRight') passo(1)
      if (e.key === 'ArrowLeft') passo(-1)
    }
    document.addEventListener('keydown', tecla)
    document.body.classList.add('travado')
    return () => {
      document.removeEventListener('keydown', tecla)
      document.body.classList.remove('travado')
    }
  }, [aberta, fechar, passo])

  const alt = (img, i) => img.legenda || `${titulo || 'Registro'}, imagem ${i + 1}`
  const cols = imagens.length === 1 ? 'galeria--1' : imagens.length === 2 ? 'galeria--2' : 'galeria--3'

  return (
    <>
      <div className={`galeria ${cols}`}>
        {imagens.map((img, i) => (
          <button key={img.url + i} type="button" className="galeria__item m-zoom" onClick={() => setAberta(i)} aria-label={`Ampliar: ${alt(img, i)}`}>
            <img {...fontes(img.url, '(max-width: 639px) 50vw, 420px')} alt={alt(img, i)} loading="lazy" />
          </button>
        ))}
      </div>

      {aberta !== null &&
        createPortal(
          <div className="lightbox" role="dialog" aria-modal="true" aria-label="Imagem ampliada" onClick={fechar}>
            <img src={imagens[aberta].url} alt={alt(imagens[aberta], aberta)} onClick={(e) => e.stopPropagation()} />
            <button className="btn btn--secondary lightbox__fechar" type="button" onClick={fechar}>Fechar</button>
            {imagens.length > 1 && (
              <div className="btn-row lightbox__setas" onClick={(e) => e.stopPropagation()}>
                <button className="btn btn--secondary" type="button" onClick={() => passo(-1)}>Imagem anterior</button>
                <button className="btn btn--secondary" type="button" onClick={() => passo(1)}>Próxima imagem</button>
              </div>
            )}
          </div>,
          document.body,
        )}
    </>
  )
}
