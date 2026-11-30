// Um campo no padrão do kit: rótulo visível acima, o erro embaixo, ligado por aria-describedby.
export default function Campo({ id, rotulo, erro, largo = false, children }) {
  return (
    <div className={`field${largo ? ' field--full' : ''}`}>
      <label htmlFor={id}>{rotulo}</label>
      {children}
      {erro && <p className="field__error" id={`${id}-erro`}>{erro}</p>}
    </div>
  )
}
