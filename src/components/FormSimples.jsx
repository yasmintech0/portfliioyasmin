import { useState } from 'react'
import Modal from './Modal.jsx'
import Campo from './Campo.jsx'

// Dois campos (título e texto), usado para partes e subtítulos.
export default function FormSimples({ titulo, rotulo1, rotulo2, valor1 = '', valor2 = '', aoFechar, aoSalvar }) {
  const [a, setA] = useState(valor1)
  const [b, setB] = useState(valor2)
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState('')
  const [erroA, setErroA] = useState('')

  async function salvar(e) {
    e.preventDefault()
    if (!a.trim()) return setErroA(`Escreva o ${rotulo1.toLowerCase()}.`)
    setErroA('')
    setSalvando(true)
    setErro('')
    try {
      await aoSalvar(a.trim(), b.trim())
    } catch (err) {
      setErro(err.message)
      setSalvando(false)
    }
  }

  return (
    <Modal
      titulo={titulo}
      aoFechar={aoFechar}
      rodape={
        <>
          <button type="submit" form="form-simples" className="btn btn--primary" disabled={salvando}>{salvando ? 'Salvando' : 'Salvar'}</button>
          <button type="button" className="btn btn--secondary" onClick={aoFechar}>Cancelar</button>
          <p className="form__status" role="status">{erro}</p>
        </>
      }
    >
      <form id="form-simples" className="form" onSubmit={salvar} noValidate>
        <Campo id="s-a" rotulo={rotulo1} erro={erroA} largo>
          <input id="s-a" value={a} onChange={(e) => setA(e.target.value)} aria-invalid={!!erroA || undefined} aria-describedby={erroA ? 's-a-erro' : undefined} />
        </Campo>
        <Campo id="s-b" rotulo={rotulo2} largo>
          <textarea id="s-b" rows={4} value={b} onChange={(e) => setB(e.target.value)} />
        </Campo>
      </form>
    </Modal>
  )
}
