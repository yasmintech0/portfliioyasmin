// Liga a camada de movimento e os momentos do kit da taste-skill (public/assets) a um app React.
// Os scripts do kit leem o DOM uma vez; aqui eles rodam depois que o React desenhou o conteúdo.

let motionCarregado = false

// A entrada do hero (uma vez por visita) e o hover dos links e botões.
export async function iniciarMovimento() {
  if (motionCarregado) return
  motionCarregado = true
  try {
    await import(/* @vite-ignore */ `${location.origin}/assets/motion/motion.js`)
  } catch {
    document.documentElement.classList.add('m-enter-done')
  }
}

// Monta os [data-moment] que estiverem na página (o kit não monta duas vezes o mesmo elemento).
export async function montarMomentos(raiz = document) {
  if (!raiz.querySelector('[data-moment]')) return
  try {
    const m = await import(/* @vite-ignore */ `${location.origin}/assets/moments/moments.js`)
    m.mountAll(raiz)
  } catch { /* sem o momento, a foto fica parada, como no modo de movimento reduzido */ }
}
