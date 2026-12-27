// Experimental slicing interchange adapter; not the shared Foundry asset schema.
export function validateManifest(value) {
  if (value?.version !== 1) throw new TypeError('Unsupported sprite manifest version');
  const image = value.image;
  const positive = n => Number.isSafeInteger(n) && n > 0;
  if (!image || typeof image.file !== 'string' || !image.file || /[/\\]/.test(image.file) || image.file === '..'
    || !positive(image.width) || !positive(image.height)) throw new TypeError('Invalid image metadata');
  if (!Array.isArray(value.frames) || !value.frames.length || value.frames.length > 10000) throw new TypeError('Invalid frame list');
  const frames = value.frames.map(f => {
    if (!f || !Number.isSafeInteger(f.x) || f.x < 0 || !Number.isSafeInteger(f.y) || f.y < 0
      || !positive(f.width) || !positive(f.height) || f.width > image.width - f.x || f.height > image.height - f.y)
      throw new TypeError('Frame outside sheet');
    return { x:f.x, y:f.y, width:f.width, height:f.height };
  });
  return {version:1, image:{...image}, frames};
}
export function renderFrame(context, image, input, index = 0) {
  const manifest = validateManifest(input);
  if (image.naturalWidth !== manifest.image.width || image.naturalHeight !== manifest.image.height)
    throw new TypeError('Decoded image dimensions do not match manifest');
  if (!Number.isInteger(index) || !manifest.frames[index]) throw new RangeError('Invalid frame index');
  const f = manifest.frames[index];
  context.drawImage(image, f.x, f.y, f.width, f.height, 0, 0, f.width, f.height);
}
