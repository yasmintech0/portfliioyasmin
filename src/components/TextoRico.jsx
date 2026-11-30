// Mostra o texto da aluna respeitando parágrafos e quebras de linha,
// transformando endereços (https://…) em links clicáveis.
const RE_URL = /(https?:\/\/[^\s)]+)/g

function comLinks(linha, k) {
  return linha.split(RE_URL).map((parte, i) =>
    /^https?:\/\//.test(parte) ? (
      <a key={`${k}-${i}`} href={parte} target="_blank" rel="noreferrer">{parte}</a>
    ) : (
      parte
    ),
  )
}

export default function TextoRico({ texto }) {
  const paragrafos = texto.replace(/\r/g, '').split(/\n{2,}/).filter((p) => p.trim())
  return (
    <div className="texto-rico">
      {paragrafos.map((p, i) => {
        const linhas = p.split('\n')
        const lista = linhas.every((l) => /^\s*[-•*]\s+/.test(l))
        if (lista) {
          return (
            <ul key={i}>
              {linhas.map((l, j) => <li key={j}>{comLinks(l.replace(/^\s*[-•*]\s+/, ''), `${i}-${j}`)}</li>)}
            </ul>
          )
        }
        return (
          <p key={i}>
            {linhas.map((l, j) => (
              <span key={j}>
                {j > 0 && <br />}
                {comLinks(l, `${i}-${j}`)}
              </span>
            ))}
          </p>
        )
      })}
    </div>
  )
}
