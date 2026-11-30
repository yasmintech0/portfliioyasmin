// Reduz a imagem antes de enviar: fotos de celular chegam com 4–8 MB.
export async function comprimirImagem(file, ladoMax = 1800, qualidade = 0.82) {
  if (!file.type.startsWith('image/')) throw new Error('Escolha um arquivo de imagem.')
  if (file.type === 'image/gif' || file.type === 'image/svg+xml') return file

  const bitmap = await carregar(file)
  const escala = Math.min(1, ladoMax / Math.max(bitmap.width, bitmap.height))
  const w = Math.round(bitmap.width * escala)
  const h = Math.round(bitmap.height * escala)

  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, w, h)
  ctx.drawImage(bitmap, 0, 0, w, h)

  return await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', qualidade))
}

function carregar(file) {
  if ('createImageBitmap' in window) {
    return createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => viaImg(file))
  }
  return viaImg(file)
}

function viaImg(file) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Não consegui abrir essa imagem.'))
    img.src = URL.createObjectURL(file)
  })
}
