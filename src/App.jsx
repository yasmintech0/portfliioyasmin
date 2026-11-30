import { useEffect, useRef } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import { Cortina, pagina } from './lib/animacao.jsx'
import { createPortal } from 'react-dom'
import { Route, Routes, useLocation } from 'react-router-dom'
import Cabecalho from './components/Cabecalho.jsx'
import Rodape from './components/Rodape.jsx'
import BarraEdicao from './components/BarraEdicao.jsx'
import Inicio from './pages/Inicio.jsx'
import Secao from './pages/Secao.jsx'
import Entrar from './pages/Entrar.jsx'
import NaoEncontrada from './pages/NaoEncontrada.jsx'
import { usePortfolio } from './lib/contexto.jsx'
import { nomeCurto } from './lib/util.js'

export default function App() {
  const location = useLocation()
  const { pathname, hash } = location
  const { perfil, sessao } = usePortfolio()
  const primeira = useRef(true)
  const ultimo = useRef(pathname)
  if (ultimo.current !== pathname) {
    primeira.current = false
    ultimo.current = pathname
  }

  // na mesma página, um link com âncora (/#partes) rola até ela
  useEffect(() => {
    if (!hash) return
    document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' })
  }, [hash])

  useEffect(() => {
    if (perfil?.nome) {
      document.title = `${nomeCurto(perfil)}: portfólio do técnico em Informática, SESI/SENAI`
    }
  }, [perfil])

  useEffect(() => {
    document.body.classList.toggle('editando', !!sessao)
  }, [sessao])

  return createPortal(
    <MotionConfig reducedMotion="user">
      <Cabecalho />
      {/* troca de tela: a página atual sai, a cortina passa e a nova entra; o topo volta para cima no meio */}
      <AnimatePresence mode="wait" initial={false} onExitComplete={() => !location.hash && window.scrollTo(0, 0)}>
        <motion.main key={pathname} id="top" variants={pagina} initial="initial" animate="animate" exit="exit">
          <Routes location={location}>
            <Route path="/" element={<Inicio />} />
            <Route path="/secao/:id" element={<Secao />} />
            <Route path="/entrar" element={<Entrar />} />
            <Route path="*" element={<NaoEncontrada />} />
          </Routes>
        </motion.main>
      </AnimatePresence>
      <Rodape />
      <BarraEdicao />
      <Cortina key={pathname} primeira={primeira.current} />
    </MotionConfig>,
    document.body,
  )
}
