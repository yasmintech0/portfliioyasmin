import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion } from 'motion/react'
import { EASE, Revela, grupo, item } from '../lib/animacao.jsx'
import { api } from '../lib/api.js'
import { usePortfolio } from '../lib/contexto.jsx'
import { iniciarMovimento, montarMomentos } from '../lib/kit.js'
import { ACAO_PRINCIPAL, ROTA_PROJETOS, SECAO_DESTAQUE, fontes, formatarData, nomeCurto, plural, resumo } from '../lib/util.js'
import Carregando from '../components/Carregando.jsx'

const SETA = (
  <svg className="m-arrow" viewBox="0 0 12 12" aria-hidden="true">
    <path className="m-arrow__stem" d="M1 6h8" />
    <path className="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5" />
  </svg>
)

export default function Inicio() {
  const { perfil, secoes, carregando, erro } = usePortfolio()
  const [projetos, setProjetos] = useState(null)

  useEffect(() => {
    api.listRegistros(SECAO_DESTAQUE)
      .then((r) => setProjetos([...r].sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)))))
      .catch(() => setProjetos([]))
  }, [])

  const pronto = !carregando && !!perfil && projetos !== null

  const { hash } = useLocation()
  useEffect(() => {
    if (!pronto) return
    iniciarMovimento()
    montarMomentos(document)
    if (hash) requestAnimationFrame(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }))
  }, [pronto]) // eslint-disable-line react-hooks/exhaustive-deps

  const destaque = useMemo(() => projetos?.find((p) => p.imagens.length) ?? projetos?.[0], [projetos])
  const outros = useMemo(() => (projetos ?? []).filter((p) => p !== destaque).slice(0, 4), [projetos, destaque])
  // uma foto nunca aparece duas vezes: a da lista de partes é outra que não a do destaque
  const fotoPartes = useMemo(() => {
    const todas = (projetos ?? []).flatMap((p) => p.imagens)
    return todas.find((img) => img.url !== destaque?.imagens[0]?.url) ?? null
  }, [projetos, destaque])

  if (erro && !perfil) return <div className="pagina wrap"><p>{erro}</p></div>
  if (!pronto) return <Carregando />

  const nome = nomeCurto(perfil)
  const turma = [perfil.serie, perfil.turma].filter(Boolean).join(' ')
  const lead =
    perfil.apresentacao?.trim() ||
    `Atividades, registros e reflexões do ${turma || 'ensino médio'} do curso ${perfil.curso || 'técnico em Informática'}, no ${perfil.itinerario || 'Itinerário Integrado SESI/SENAI'}. Ano letivo de ${perfil.ano_letivo || new Date().getFullYear()}.`
  const bimestrais = secoes.filter((s) => s.periodicidade === 'Bimestral').length

  const botoes = (
    <div className="btn-row">
      <Link className="btn btn--primary" to={ROTA_PROJETOS}>{ACAO_PRINCIPAL}{SETA}</Link>
      <Link className="btn btn--secondary" to="/secao/quem-sou-eu">Conhecer a Yasmin</Link>
    </div>
  )

  return (
    <>
      {perfil.foto_url ? (
        <section className="hero hero--split" data-enter aria-labelledby="hero-h">
          <div className="wrap">
            <div className="hero-text grid hero__grid">
              <div className="hero__text span-5">
                <h1 id="hero-h">Portfólio de Informática de {nome}</h1>
                <p className="hero__lead">{lead}</p>
                {botoes}
              </div>
              <div className="hero__media span-6 start-7">
                <img {...fontes(perfil.foto_url, '(max-width: 639px) 100vw, (max-width: 1023px) 1100px, 1100px')} alt={`Foto de ${nome}`} fetchpriority="high" />
              </div>
            </div>
          </div>
        </section>
      ) : (
        <section className="hero hero--statement" data-enter aria-labelledby="hero-h">
          <div className="wrap">
            <div className="hero-text hero__in">
              <div>
                <h1 id="hero-h">Portfólio de Informática de {nome}</h1>
                <p className="hero__lead">{lead}</p>
                {botoes}
              </div>
              <dl className="hero__facts">
                <div><dt>Turma</dt><dd>{turma || 'Ensino médio'}</dd></div>
                <div><dt>Curso</dt><dd>{perfil.curso}</dd></div>
                <div><dt>Escola</dt><dd>{perfil.escola}</dd></div>
                <div><dt>Ano letivo</dt><dd>{perfil.ano_letivo}</dd></div>
              </dl>
            </div>
          </div>
        </section>
      )}

      {destaque && (
        <section className="section ground-inverse" id="projetos" aria-labelledby="projetos-h">
          <div className="wrap">
            <Revela className="section-head">
              <h2 id="projetos-h">
                Atividades do ano. <span className="muted">{plural(projetos.length, 'registro publicado', 'registros publicados')}.</span>
              </h2>
            </Revela>
            <div className="grid grid--top">
              <motion.div
                className="span-5 stack-5"
                initial={{ opacity: 0, x: -40 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.7, ease: EASE }}
              >
                <p className="t-label muted">
                  {[destaque.bimestre && `${destaque.bimestre}º bimestre`, destaque.disciplina, formatarData(destaque.data_registro)]
                    .filter(Boolean)
                    .join(' · ') || 'Registro mais recente'}
                </p>
                <h3 className="destaque__titulo">{destaque.titulo || 'Registro sem título'}</h3>
                {destaque.texto && <p>{resumo(destaque.texto, 160)}</p>}
                <p><Link className="link" to={ROTA_PROJETOS}>Ler o registro completo</Link></p>
              </motion.div>
              {destaque.imagens.length > 0 ? (
                <figure className="develop span-6 start-7" data-moment="picture-develops">
                  <img
                    {...fontes(destaque.imagens[0].url, '(max-width: 639px) 100vw, 900px')}
                    alt={destaque.imagens[0].legenda || destaque.titulo || 'Imagem da atividade'}
                    loading="lazy"
                  />
                </figure>
              ) : (
                outros.length > 0 && (
                  <ul className="rows span-6 start-7">
                    {outros.map((p) => (
                      <li key={p.id}>
                        <Link className="rows__name link" to={ROTA_PROJETOS}>{p.titulo || 'Registro sem título'}</Link>
                        <span className="rows__value">{p.bimestre ? `${p.bimestre}º bimestre` : p.disciplina}</span>
                      </li>
                    ))}
                  </ul>
                )
              )}
            </div>
          </div>
        </section>
      )}

      <section className={`section${fotoPartes ? ' partes--foto' : ''}`} id="partes" aria-labelledby="partes-h" style={{ "--hm": fotoPartes ? 1 : 2 }}>
        <div className="wrap">
          <Revela className="section-head">
            <h2 id="partes-h">
              As {secoes.length} partes do portfólio.{' '}
              <span className="muted">{plural(bimestrais, 'é preenchida', 'são preenchidas')} a cada bimestre.</span>
            </h2>
          </Revela>
          {fotoPartes ? (
            <div className="grid grid--top">
              <motion.ul className="rows span-6" variants={grupo} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.2 }}>
                {secoes.map((s, n) => (
                  <motion.li key={s.id} variants={item}>
                    <Link className="rows__name link" to={`/secao/${s.id}`}>{n + 1}. {s.titulo}</Link>
                    <span className="rows__value">{s.total ? plural(s.total, 'registro', 'registros') : s.periodicidade}</span>
                  </motion.li>
                ))}
              </motion.ul>
              <Link className="frame frame--photo partes__foto span-6 start-7 m-zoom" to={ROTA_PROJETOS} aria-label={ACAO_PRINCIPAL}>
                <img className="frame__img" {...fontes(fotoPartes.url, '(max-width: 639px) 100vw, 800px')} alt={fotoPartes.legenda || 'Imagem de uma atividade'} />
              </Link>
            </div>
          ) : (
            <div className="grid grid--top">
              {[secoes.slice(0, Math.ceil(secoes.length / 2)), secoes.slice(Math.ceil(secoes.length / 2))].map((partes, i) => (
                <motion.ul key={i} className={`rows span-6${i ? ' start-7' : ''}`} variants={grupo} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.2 }}>
                  {partes.map((s) => (
                    <motion.li key={s.id} variants={item}>
                      <Link className="rows__name link" to={`/secao/${s.id}`}>{secoes.indexOf(s) + 1}. {s.titulo}</Link>
                      <p>{s.descricao}</p>
                      <span className="rows__value">{s.total ? plural(s.total, 'registro', 'registros') : s.periodicidade}</span>
                    </motion.li>
                  ))}
                </motion.ul>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  )
}
