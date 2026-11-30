import { embedDeVideo, urlSegura } from '../lib/util.js'

export default function Video({ url, titulo }) {
  const v = embedDeVideo(url)
  if (!v) return null
  if (v.tipo === 'iframe') {
    return (
      <div className="video">
        <iframe src={v.src} title={`Vídeo: ${titulo || 'registro'}`} allow="encrypted-media; picture-in-picture" allowFullScreen loading="lazy" />
      </div>
    )
  }
  if (v.tipo === 'video') {
    return (
      <div className="video">
        <video src={v.src} controls preload="metadata" />
      </div>
    )
  }
  const link = urlSegura(v.src)
  return link ? <a className="link" href={link} target="_blank" rel="noreferrer">Assistir ao vídeo</a> : null
}
