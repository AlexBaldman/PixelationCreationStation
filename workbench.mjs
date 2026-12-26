import { sliceGrid } from './slice.mjs'

const byId = id => document.getElementById(id)
const sourceInput = byId('source')
const grid = byId('grid')
const canvas = byId('frame')
const context = canvas.getContext('2d')
const dimensions = byId('dimensions')
const status = byId('status')
const position = byId('position')
const previous = byId('previous')
const next = byId('next')
const play = byId('play')
const exportButton = byId('export')

let source = null
let loadVersion = 0
let frames = []
let index = 0
let playback

function pause() {
  clearInterval(playback)
  playback = undefined
  play.textContent = 'Play'
}

function drawFrame() {
  const frame = frames[index]
  canvas.hidden = !frame
  position.textContent = frame ? `Frame ${index + 1} of ${frames.length}` : 'No frames'
  if (!frame) return

  const { x, y, width, height } = frame
  canvas.width = width
  canvas.height = height
  context.drawImage(source.image, x, y, width, height, 0, 0, width, height)
}

function move(offset) {
  if (frames.length) {
    index = (index + offset + frames.length) % frames.length
    drawFrame()
  }
}

function updateGrid() {
  pause()
  frames = []
  index = 0
  if (source) {
    try {
      if (!grid.checkValidity()) throw new RangeError('Enter a whole number in each grid field.')
      const options = Object.fromEntries(
        Array.from(new FormData(grid), ([field, value]) => [field, Number(value)]),
      )
      frames = sliceGrid({ ...options, width: source.image.naturalWidth, height: source.image.naturalHeight })
      status.textContent = ''
    } catch (error) {
      status.textContent = error.message
    }
  }
  previous.disabled = next.disabled = play.disabled = frames.length < 2
  exportButton.disabled = frames.length === 0
  drawFrame()
}

async function decodePng(file) {
  const header = new DataView(await file.slice(0, 24).arrayBuffer())
  if (header.byteLength < 24 || header.getUint32(0) !== 0x89504e47
    || header.getUint32(4) !== 0x0d0a1a0a || header.getUint32(8) !== 13
    || header.getUint32(12) !== 0x49484452) {
    throw new Error('Choose a valid PNG file.')
  }
  const width = header.getUint32(16)
  const height = header.getUint32(20)
  if (!width || !height || width > 8192 || height > 8192 || width * height > 16000000) {
    throw new Error('Use a sheet up to 8,192 pixels on either side and 16 million pixels total.')
  }

  const image = new Image()
  const url = URL.createObjectURL(file)
  try {
    image.src = url
    await image.decode()
    return image
  } catch {
    throw new Error('This PNG could not be decoded.')
  } finally {
    URL.revokeObjectURL(url)
  }
}

sourceInput.addEventListener('change', async () => {
  const file = sourceInput.files[0]
  const version = ++loadVersion
  source = null
  status.textContent = ''
  dimensions.textContent = file ? 'Reading PNG…' : 'Choose a PNG to begin.'
  updateGrid()
  if (!file) return

  try {
    const image = await decodePng(file)
    if (version !== loadVersion) return
    source = { image, name: file.name }
    dimensions.textContent = `${image.naturalWidth} × ${image.naturalHeight} px`
    updateGrid()
  } catch (error) {
    if (version !== loadVersion) return
    dimensions.textContent = 'No sheet loaded.'
    status.textContent = error.message
  }
})

grid.addEventListener('submit', event => event.preventDefault())
grid.addEventListener('input', updateGrid)
previous.addEventListener('click', () => { pause(); move(-1) })
next.addEventListener('click', () => { pause(); move(1) })
play.addEventListener('click', () => {
  if (playback !== undefined) {
    pause()
    return
  }
  play.textContent = 'Pause'
  playback = setInterval(() => move(1), 125)
})

exportButton.addEventListener('click', () => {
  if (!source || !frames.length) return
  const manifest = {
    version: 1,
    image: {
      file: source.name,
      width: source.image.naturalWidth,
      height: source.image.naturalHeight,
    },
    frames,
  }
  const url = URL.createObjectURL(new Blob([JSON.stringify(manifest, null, 2) + '\n'], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = source.name.replace(/\.png$/i, '') + '.sprites.json'
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
})
