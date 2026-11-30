import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { api } from './api.js'

const Ctx = createContext(null)

export function PortfolioProvider({ children }) {
  const [perfil, setPerfil] = useState(null)
  const [secoes, setSecoes] = useState([])
  const [sessao, setSessao] = useState(null)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [aviso, setAviso] = useState(null)

  const recarregar = useCallback(async () => {
    try {
      const [p, s] = await Promise.all([api.getPerfil(), api.listSecoes()])
      setPerfil(p)
      setSecoes(s)
      setErro('')
    } catch (e) {
      setErro(e.message)
    } finally {
      setCarregando(false)
    }
  }, [])

  const atualizarSessao = useCallback(async () => {
    try {
      setSessao(await api.getSessao())
    } catch {
      setSessao(null)
    }
  }, [])

  useEffect(() => {
    recarregar()
    atualizarSessao()
    return api.onAuth(atualizarSessao)
  }, [recarregar, atualizarSessao])

  const notificar = useCallback((texto, tipo = 'ok') => {
    const id = Date.now()
    setAviso({ id, texto, tipo })
    setTimeout(() => setAviso((a) => (a?.id === id ? null : a)), 3200)
  }, [])

  const valor = useMemo(
    () => ({
      perfil,
      secoes,
      sessao,
      editando: !!sessao?.admin,
      carregando,
      erro,
      recarregar,
      notificar,
    }),
    [perfil, secoes, sessao, carregando, erro, recarregar, notificar],
  )

  return (
    <Ctx.Provider value={valor}>
      {children}
      {aviso && (
        <div className={`aviso aviso--${aviso.tipo}`} role="status">
          {aviso.texto}
        </div>
      )}
    </Ctx.Provider>
  )
}

export const usePortfolio = () => useContext(Ctx)
