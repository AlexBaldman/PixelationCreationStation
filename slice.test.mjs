import assert from 'node:assert/strict'
import test from 'node:test'
import { sliceGrid } from './slice.mjs'

const dimensions = { width: 16, height: 12, frameWidth: 4, frameHeight: 3 }

test('slices an exact grid in row-major order', () => {
  assert.deepEqual(sliceGrid({ width: 8, height: 6, frameWidth: 4, frameHeight: 3 }), [
    { x: 0, y: 0, width: 4, height: 3 },
    { x: 4, y: 0, width: 4, height: 3 },
    { x: 0, y: 3, width: 4, height: 3 },
    { x: 4, y: 3, width: 4, height: 3 },
  ])
})

test('applies spacing only between frames and skips partial edge cells', () => {
  assert.deepEqual(sliceGrid({ ...dimensions, spacing: 2, margin: 1 }), [
    { x: 1, y: 1, width: 4, height: 3 },
    { x: 7, y: 1, width: 4, height: 3 },
    { x: 1, y: 6, width: 4, height: 3 },
    { x: 7, y: 6, width: 4, height: 3 },
  ])
  assert.equal(sliceGrid({ ...dimensions, width: 12, height: 10, spacing: 2, margin: 1 }).length, 4)
})

test('rejects invalid parameters and grids with no complete frames', () => {
  for (const override of [
    { frameWidth: 0 }, { frameHeight: 1.5 }, { frameWidth: Infinity },
    { spacing: -1 }, { spacing: 17 }, { margin: -1 }, { margin: 5 }, { frameWidth: 17 },
  ]) assert.throws(() => sliceGrid({ ...dimensions, ...override }), RangeError)
})

test('caps the total frame count', () => {
  assert.equal(sliceGrid({ width: 100, height: 100, frameWidth: 1, frameHeight: 1 }).length, 10000)
  assert.throws(() => sliceGrid({ width: 101, height: 100, frameWidth: 1, frameHeight: 1 }), RangeError)
})
