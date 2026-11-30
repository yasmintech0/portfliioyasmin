import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'

// Janela de edição (só na área de edição; visitantes nunca veem uma).
export default function Modal({ titulo, aoFechar, children, rodape, largo = false }) {
  const caixa = useRef(null)

  useEffect(() => {
    const tecla = (e) => e.key === 'Escape' && aoFechar()
    document.addEventListener('keydown', tecla)
    document.body.classList.add('travado')
    caixa.current?.querySelector('input, textarea, select')?.focus()
    return () => {
      document.removeEventListener('keydown', tecla)
      document.body.classList.remove('travado')
    }
  }, [aoFechar])

  return createPortal(
    <div className="editor" role="dialog" aria-modal="true" aria-labelledby="editor-h">
      <div className="editor__fundo" onClick={aoFechar} />
      <div className={`editor__caixa${largo ? ' editor__caixa--largo' : ''}`} ref={caixa}>
        <div className="editor__topo">
          <h2 id="editor-h">{titulo}</h2>
          <button className="btn btn--secondary" type="button" onClick={aoFechar}>Fechar</button>
        </div>
        <div className="editor__corpo">{children}</div>
        {rodape && <div className="editor__rodape btn-row">{rodape}</div>}
      </div>
    </div>,
    document.body,
  )
}
