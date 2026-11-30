import { useRef, useState } from 'react'
import Modal from './Modal.jsx'
import Campo from './Campo.jsx'
import { api } from '../lib/api.js'
import { usePortfolio } from '../lib/contexto.jsx'

const CAMPOS = [
  ['nome', 'Nome completo'],
  ['apelido', 'Nome que aparece no topo (opcional)'],
  ['serie', 'Série'],
  ['turma', 'Turma'],
  ['curso', 'Curso técnico'],
  ['itinerario', 'Itinerário formativo'],
  ['ano_letivo', 'Ano letivo'],
  ['escola', 'Escola'],
]

export default function FormPerfil({ aoFechar }) {
  const { perfil, recarregar, notificar } = usePortfolio()
  const [d, setD] = useState({ ...perfil })
  const [salvando, setSalvando] = useState(false)
  const [enviandoFoto, setEnviandoFoto] = useState(false)
  const [erro, setErro] = useState('')
  const [erroNome, setErroNome] = useState('')
  const entrada = useRef(null)

  const muda = (campo) => (e) => setD((v) => ({ ...v, [campo]: e.target.value }))

  async function trocarFoto(e) {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f) return
    setEnviandoFoto(true)
    try {
      const url = await api.uploadImagem(f)
      setD((v) => ({ ...v, foto_url: url }))
    } catch (err) {
      setErro(err.message)
    } finally {
      setEnviandoFoto(false)
    }
  }

  async function salvar(e) {
    e?.preventDefault()
    if (!d.nome?.trim()) return setErroNome('Escreva o nome completo.')
    setErroNome('')
    setSalvando(true)
    setErro('')
    try {
      await api.savePerfil(d)
      await recarregar()
      notificar('Perfil atualizado.')
      aoFechar()
    } catch (err) {
      setErro(err.message)
    } finally {
      setSalvando(false)
    }
  }

  return (
    <Modal
      largo
      titulo="Editar o perfil"
      aoFechar={aoFechar}
      rodape={
        <>
          <button type="submit" form="form-perfil" className="btn btn--primary" disabled={salvando || enviandoFoto}>
            {salvando ? 'Salvando' : 'Salvar o perfil'}
          </button>
          <button type="button" className="btn btn--secondary" onClick={aoFechar}>Cancelar</button>
          <p className="form__status" role="status">{erro}</p>
        </>
      }
    >
      <form id="form-perfil" className="form" onSubmit={salvar} noValidate>
        <div className="field field--full editor__foto">
          <span className="field__rotulo">Foto</span>
          {d.foto_url && <img src={d.foto_url} alt="Foto atual" />}
          <p className="t-small">Com foto, a página inicial mostra a foto ao lado do texto. Sem foto, mostra só o texto e os dados da turma.</p>
          <div className="btn-row">
            <button type="button" className="btn btn--secondary" onClick={() => entrada.current?.click()} disabled={enviandoFoto}>
              {enviandoFoto ? 'Enviando a foto' : d.foto_url ? 'Trocar a foto' : 'Enviar uma foto'}
            </button>
            {d.foto_url && (
              <button type="button" className="btn btn--secondary" onClick={() => setD((v) => ({ ...v, foto_url: '' }))}>Tirar a foto</button>
            )}
          </div>
          <input ref={entrada} type="file" accept="image/*" hidden onChange={trocarFoto} />
        </div>

        {CAMPOS.map(([campo, rotulo]) => (
          <Campo key={campo} id={`p-${campo}`} rotulo={rotulo} erro={campo === 'nome' ? erroNome : ''}>
            <input
              id={`p-${campo}`}
              value={d[campo] ?? ''}
              onChange={muda(campo)}
              {...(campo === 'nome' ? { autoComplete: 'name', 'aria-invalid': !!erroNome || undefined, 'aria-describedby': erroNome ? 'p-nome-erro' : undefined } : {})}
            />
          </Campo>
        ))}

        <Campo id="p-apresentacao" rotulo="Apresentação no topo da página inicial (deixe em branco para usar o texto padrão)" largo>
          <textarea id="p-apresentacao" rows={4} value={d.apresentacao ?? ''} onChange={muda('apresentacao')} />
        </Campo>

        <Campo id="p-email" rotulo="E-mail de contato">
          <input id="p-email" type="email" autoComplete="email" value={d.email ?? ''} onChange={muda('email')} />
        </Campo>
        <Campo id="p-github" rotulo="Endereço do GitHub">
          <input id="p-github" type="url" value={d.github_url ?? ''} onChange={muda('github_url')} />
        </Campo>
        <Campo id="p-linkedin" rotulo="Endereço do LinkedIn">
          <input id="p-linkedin" type="url" value={d.linkedin_url ?? ''} onChange={muda('linkedin_url')} />
        </Campo>
      </form>
    </Modal>
  )
}
