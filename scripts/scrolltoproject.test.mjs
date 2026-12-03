// Run with: npm test
// Which AdrielOS folder a project link (Experience timeline) opens on the landing page.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { folderPathOf } from '../src/lib/scrollToProject.ts'
import { PROJECTS } from '../src/lib/constants.ts'

test('a listed project opens its folder under Projects', () => {
  assert.deepEqual(folderPathOf('carta_AI'), ['Projects', 'Carta AI'])
})

test('an id that is not a desktop project opens nothing', () => {
  assert.equal(folderPathOf('no_such_project'), null)
  // in-development projects are kept off the desktop too, when there are any
  for (const p of PROJECTS.filter((x) => x.inDevelopment)) assert.equal(folderPathOf(p.id), null)
})
