import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'motion/react'
import { Revela, grupo, item } from '../lib/animacao.jsx'
import { api } from '../lib/api.js'
import { usePortfolio } from '../lib/contexto.jsx'
import { iniciarMovimento } from '../lib/kit.js'
import { plural } from '../lib/util.js'
import CartaoRegistro from '../components/CartaoRegistro.jsx'
import FormRegistro from '../components/FormRegistro.jsx'
import FormSimples from '../components/FormSimples.jsx'
import FormPerfil from '../components/FormPerfil.jsx'
import FichaPerfil from '../components/FichaPerfil.jsx'
import Carregando from '../components/Carregando.jsx'
import NaoEncontrada from './NaoEncontrada.jsx'

const BIMESTRES = [1, 2, 3, 4]

export default function Secao() {
  const { id } = useParams()
  const { secoes, editando, carregando, recarregar, notificar } = usePortfolio()
  const [registros, setRegistros] = useState(null)
  const [formReg, setFormReg] = useState(null) // { subtitulo, registro?, bimestre? }
  const [formSub, setFormSub] = useState(null) // { subtitulo? }
  const [formSecao, setFormSecao] = useState(false)
  const [formPerfil, setFormPerfil] = useState(false)
  const [apagarSub, setApagarSub] = useState(null)

  const indice = secoes.findIndex((s) => s.id === id)
  const secao = secoes[indice]
  const bimestral = secao?.periodicidade === 'Bimestral'

  const carregar = useCallback(async () => {
    try {
      setRegistros(await api.listRegistros(id))
    } catch (e) {
      setRegistros([])
      notificar(e.message, 'erro')
    }
  }, [id, notificar])

  useEffect(() => {
    setRegistros(null)
    carregar()
  }, [carregar])

  useEffect(() => {
    if (!carregando) iniciarMovimento()
  }, [carregando])

  if (carregando) return <Carregando />
  if (!secao) return <NaoEncontrada />

  const anterior = secoes[indice - 1]
  const proxima = secoes[indice + 1]

  async function depoisDeSalvar() {
    setFormReg(null)
    await Promise.all([carregar(), recarregar()])
  }

  async function excluirRegistro(r) {
    try {
      await api.deleteRegistro(r.id)
      notificar('Registro apagado.')
      await Promise.all([carregar(), recarregar()])
    } catch (e) {
      notificar(e.message, 'erro')
    }
  }

  async function salvarSubtitulo(titulo, dica) {
    await api.saveSubtitulo({ id: formSub?.subtitulo?.id, secao_id: secao.id, titulo, dica })
    setFormSub(null)
    notificar('Subtítulo salvo.')
    await recarregar()
  }

  async function excluirSubtitulo(sub) {
    try {
      await api.deleteSubtitulo(sub.id)
      setApagarSub(null)
      notificar('Subtítulo apagado.')
      await Promise.all([carregar(), recarregar()])
    } catch (e) {
      notificar(e.message, 'erro')
    }
  }

  async function mover(sub, d) {
    try {
      await api.moverSubtitulo(sub.id, d)
      await recarregar()
    } catch (e) {
      notificar(e.message, 'erro')
    }
  }

  async function salvarSecao(titulo, descricao) {
    await api.saveSecao({ id: secao.id, titulo, descricao })
    setFormSecao(false)
    notificar('Parte atualizada.')
    await recarregar()
  }

  const cartoes = (lista, sub, nivel) =>
    lista.map((r, i) => (
      <Revela key={r.id} atraso={Math.min(i, 3) * 0.08}>
      <CartaoRegistro
        registro={r}
        nivel={nivel}
        editando={editando}
        aoEditar={() => setFormReg({ subtitulo: sub, registro: r })}
        aoExcluir={() => excluirRegistro(r)}
      />
      </Revela>
    ))

  return (
    <div className="pagina">
      <div className="wrap">
        <motion.header className="pagina__topo" variants={grupo} initial="hidden" animate="show" key={secao.id}>
          <motion.p variants={item} className="t-label muted">
            Parte {indice + 1} de {secoes.length}, {secao.periodicidade.toLowerCase()}
          </motion.p>
          <motion.h1 variants={item}>{secao.titulo}</motion.h1>
          {secao.descricao && <motion.p variants={item} className="t-lead measure">{secao.descricao}</motion.p>}
          {editando && (
            <div className="btn-row">
              <button className="btn btn--secondary" type="button" onClick={() => setFormSecao(true)}>Editar título e descrição</button>
            </div>
          )}
          {secao.subtitulos.length > 1 && (
            <motion.nav variants={item} className="pagina__indice" aria-label="Nesta parte">
              <ul>
                {secao.subtitulos.map((t) => (
                  <li key={t.id}><a className="link" href={`#sub-${t.id}`}>{t.titulo}</a></li>
                ))}
              </ul>
            </motion.nav>
          )}
        </motion.header>

        {secao.id === 'quem-sou-eu' && <FichaPerfil editando={editando} aoEditar={() => setFormPerfil(true)} />}

        {registros === null ? (
          <Carregando />
        ) : (
          secao.subtitulos.map((sub, i) => {
            const regs = registros.filter((r) => r.subtitulo_id === sub.id)
            const semBimestre = regs.filter((r) => !r.bimestre)
            return (
              <section key={sub.id} id={`sub-${sub.id}`} className="subtitulo" aria-labelledby={`sub-h-${sub.id}`}>
                <Revela as="h2" id={`sub-h-${sub.id}`}>{sub.titulo}</Revela>

                {editando && (
                  <div className="subtitulo__edicao">
                    {sub.dica && <p className="t-small"><strong>Para escrever aqui:</strong> {sub.dica}</p>}
                    <div className="btn-row">
                      <button className="btn btn--primary" type="button" onClick={() => setFormReg({ subtitulo: sub })}>Adicionar registro</button>
                      <button className="btn btn--secondary" type="button" onClick={() => setFormSub({ subtitulo: sub })}>Renomear</button>
                      <button className="btn btn--secondary" type="button" onClick={() => mover(sub, -1)} disabled={i === 0} aria-label="Subir subtítulo">↑</button>
                      <button className="btn btn--secondary" type="button" onClick={() => mover(sub, 1)} disabled={i === secao.subtitulos.length - 1} aria-label="Descer subtítulo">↓</button>
                      {apagarSub === sub.id ? (
                        <>
                          <button className="btn btn--secondary perigo" type="button" onClick={() => excluirSubtitulo(sub)}>
                            Apagar com {plural(regs.length, 'registro', 'registros')}
                          </button>
                          <button className="btn btn--secondary" type="button" onClick={() => setApagarSub(null)}>Cancelar</button>
                        </>
                      ) : (
                        <button className="btn btn--secondary perigo" type="button" onClick={() => setApagarSub(sub.id)}>Apagar subtítulo</button>
                      )}
                    </div>
                  </div>
                )}

                {regs.length === 0 && !editando && <p className="muted">Ainda sem registros nesta parte.</p>}

                {bimestral ? (
                  <>
                    {BIMESTRES.map((b) => {
                      const doBim = regs.filter((r) => r.bimestre === b)
                      if (!doBim.length) return null
                      return (
                        <div className="bimestre" key={b}>
                          <h3>{b}º bimestre</h3>
                          <div className="lista-registros">{cartoes(doBim, sub, 4)}</div>
                        </div>
                      )
                    })}
                    {semBimestre.length > 0 && (
                      <div className="bimestre">
                        <h3>Sem bimestre</h3>
                        <div className="lista-registros">{cartoes(semBimestre, sub, 4)}</div>
                      </div>
                    )}
                  </>
                ) : (
                  regs.length > 0 && <div className="lista-registros">{cartoes(regs, sub, 3)}</div>
                )}
              </section>
            )
          })
        )}

        {editando && (
          <div className="btn-row pagina__novo">
            <button className="btn btn--secondary" type="button" onClick={() => setFormSub({})}>Adicionar subtítulo nesta parte</button>
          </div>
        )}

        <Revela as="nav" className="paginacao" aria-label="Outras partes">
          {anterior ? (
            <Link className="paginacao__link card" to={`/secao/${anterior.id}`}>
              <span className="t-label muted">Parte anterior</span>
              <span className="t-card">{anterior.titulo}</span>
            </Link>
          ) : (
            <Link className="paginacao__link card" to="/">
              <span className="t-label muted">Voltar</span>
              <span className="t-card">Início</span>
            </Link>
          )}
          {proxima && (
            <Link className="paginacao__link card" to={`/secao/${proxima.id}`}>
              <span className="t-label muted">Próxima parte</span>
              <span className="t-card">{proxima.titulo}</span>
            </Link>
          )}
        </Revela>
      </div>

      {formReg && (
        <FormRegistro
          subtitulo={formReg.subtitulo}
          registro={formReg.registro}
          bimestral={bimestral}
          extrasAbertos={false}
          aoFechar={() => setFormReg(null)}
          aoSalvar={depoisDeSalvar}
        />
      )}

      {formSub && (
        <FormSimples
          titulo={formSub.subtitulo ? 'Renomear subtítulo' : 'Novo subtítulo'}
          rotulo1="Nome do subtítulo"
          rotulo2="Orientação para você (só aparece no modo edição)"
          valor1={formSub.subtitulo?.titulo}
          valor2={formSub.subtitulo?.dica}
          aoFechar={() => setFormSub(null)}
          aoSalvar={salvarSubtitulo}
        />
      )}

      {formSecao && (
        <FormSimples
          titulo="Editar a parte"
          rotulo1="Título"
          rotulo2="Descrição curta"
          valor1={secao.titulo}
          valor2={secao.descricao}
          aoFechar={() => setFormSecao(false)}
          aoSalvar={salvarSecao}
        />
      )}

      {formPerfil && <FormPerfil aoFechar={() => setFormPerfil(false)} />}
    </div>
  )
}
