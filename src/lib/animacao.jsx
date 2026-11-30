// Animações com Motion (skill motion-framer): troca de tela, entradas em sequência e blocos que
// aparecem ao rolar. Só transform e opacity; com "reduzir movimento" no sistema, tudo fica parado.
import { motion, useReducedMotion } from 'motion/react'

export const EASE = [0.22, 1, 0.36, 1]

// A página inteira: sai subindo e apagando, a nova entra subindo depois que a cortina passa.
export const pagina = {
  initial: { opacity: 0, y: 32 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE, delay: 0.32 } },
  exit: { opacity: 0, y: -20, transition: { duration: 0.28, ease: [0.4, 0, 1, 1] } },
}

// Grupo que entra filho por filho
export const grupo = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } },
}
export const item = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE } },
}

// A cortina vinho que cobre a tela e sobe a cada troca de página.
export function Cortina({ primeira }) {
  const reduzir = useReducedMotion()
  if (primeira || reduzir) return null
  return (
    <motion.div
      className="cortina"
      aria-hidden="true"
      initial={{ y: '100%' }}
      animate={{ y: ['100%', '0%', '0%', '-100%'] }}
      transition={{ duration: 0.95, times: [0, 0.36, 0.5, 1], ease: EASE }}
    >
      <motion.span
        className="cortina__marca"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: [0, 1, 1, 0], scale: [0.8, 1, 1, 1.1] }}
        transition={{ duration: 0.95, times: [0, 0.36, 0.55, 0.8] }}
      />
    </motion.div>
  )
}

// Um bloco que aparece subindo quando entra na tela (uma vez só).
export function Revela({ as = 'div', atraso = 0, children, ...resto }) {
  const Comp = motion[as]
  return (
    <Comp
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.65, ease: EASE, delay: atraso }}
      {...resto}
    >
      {children}
    </Comp>
  )
}
