const MAX_FRAMES = 10000

export function sliceGrid({ width, height, frameWidth, frameHeight, spacing = 0, margin = 0 }) {
  const positive = [width, height, frameWidth, frameHeight]
  const nonnegative = [spacing, margin]
  if (positive.some(value => !Number.isSafeInteger(value) || value < 1)
    || nonnegative.some(value => !Number.isSafeInteger(value) || value < 0)) {
    throw new RangeError('Frame sizes must be positive whole numbers. Spacing and margin must be nonnegative whole numbers.')
  }
  if (frameWidth > width || frameHeight > height || margin > (width - frameWidth) / 2
    || margin > (height - frameHeight) / 2) {
    throw new RangeError('The sheet is too small for a full frame at this margin.')
  }
  if (spacing > Math.max(width, height)) {
    throw new RangeError('Spacing cannot exceed the largest sheet dimension.')
  }

  const columns = 1 + Math.floor((width - 2 * margin - frameWidth) / (frameWidth + spacing))
  const rows = 1 + Math.floor((height - 2 * margin - frameHeight) / (frameHeight + spacing))
  if (columns * rows > MAX_FRAMES) {
    throw new RangeError('Adjust the grid to produce 10,000 frames or fewer.')
  }

  return Array.from({ length: columns * rows }, (_, index) => ({
    x: margin + (index % columns) * (frameWidth + spacing),
    y: margin + Math.floor(index / columns) * (frameHeight + spacing),
    width: frameWidth,
    height: frameHeight,
  }))
}
