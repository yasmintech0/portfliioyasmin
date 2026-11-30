import { useState } from 'react'

export default function BlocoCodigo({ codigo, linguagem }) {
  const [copiado, setCopiado] = useState(false)

  async function copiar() {
    try {
      await navigator.clipboard.writeText(codigo)
      setCopiado(true)
      setTimeout(() => setCopiado(false), 1800)
    } catch { /* navegador sem permissão */ }
  }

  return (
    <div className="codigo">
      <div className="codigo__topo">
        <span className="t-label">{linguagem || 'Código'}</span>
        <button className="btn btn--secondary" type="button" onClick={copiar}>{copiado ? 'Código copiado' : 'Copiar o código'}</button>
      </div>
      <pre><code>{codigo}</code></pre>
    </div>
  )
}
