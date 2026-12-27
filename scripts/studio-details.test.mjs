import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { Box3 } from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

const bytes = readFileSync(new URL('../public/models/studio-details.glb', import.meta.url))
const { scene } = await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length), '')

test('the Blender library provides the individual parts requested by the studio', () => {
  for (const file of ['Character', 'Room']) {
    const source = readFileSync(new URL(`../src/studio/${file}.tsx`, import.meta.url), 'utf8')
    for (const [, name] of source.matchAll(/<Detail name="([^"]+)"/g)) {
      const object = scene.getObjectByName(name)
      assert.ok(object, name)
      assert.ok(!new Box3().setFromObject(object).isEmpty(), name)
    }
  }
})

test('character parts are local to the moving joints, including the feet and book grip', () => {
  const bounds = (name) => new Box3().setFromObject(scene.getObjectByName(name))
  const head = bounds('Portrait')
  assert.ok(head.min.y < 0 && head.max.y > 0)
  assert.ok(head.min.x < 0 && head.max.x > 0)
  const hand = bounds('Cuff')
  assert.ok(hand.min.y < -0.27 && hand.max.y > 0)
  // Hip height minus thigh length gives the standing knee's height above the floor.
  assert.ok(Math.abs(0.95 - 0.46 + bounds('Runner').min.y) < 0.015)
})
