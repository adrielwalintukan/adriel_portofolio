// Run with: npm test
// Guards how api/github-profile.ts turns GitHub's REST answers into what the OS GitHub app shows.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { shapeProfile } from '../api/github-profile.ts'

const repo = (name, day, extra = {}) => ({
  name,
  description: `${name} desc`,
  language: 'TypeScript',
  stargazers_count: 2,
  html_url: `https://github.com/adrielwalintukan/${name}`,
  pushed_at: `2026-11-${String(day).padStart(2, '0')}T10:00:00Z`,
  fork: false,
  ...extra,
})

test('maps user fields and keeps the 6 most recently pushed non-fork repos', () => {
  const user = {
    login: 'adrielwalintukan',
    name: 'Adriel',
    avatar_url: 'a.png',
    bio: 'b',
    location: 'Manado',
    followers: 3,
    following: 4,
    public_repos: 20,
    html_url: 'https://github.com/adrielwalintukan',
  }
  const repos = [repo('r1', 1), repo('r2', 2), repo('r3', 3), repo('fork', 30, { fork: true }), repo('r5', 5), repo('r6', 6), repo('r7', 7), repo('r8', 8)]
  const p = shapeProfile(user, repos)
  assert.equal(p.login, 'adrielwalintukan')
  assert.equal(p.name, 'Adriel')
  assert.equal(p.avatar, 'a.png')
  assert.equal(p.location, 'Manado')
  assert.equal(p.followers, 3)
  assert.equal(p.following, 4)
  assert.equal(p.publicRepos, 20)
  assert.equal(p.url, 'https://github.com/adrielwalintukan')
  assert.equal(p.repos.length, 6)
  assert.ok(!p.repos.some((r) => r.name === 'fork'))
  assert.equal(p.repos[0].name, 'r8')
  assert.deepEqual(p.repos[0], {
    name: 'r8',
    description: 'r8 desc',
    language: 'TypeScript',
    stars: 2,
    url: 'https://github.com/adrielwalintukan/r8',
    pushedAt: '2026-11-08T10:00:00Z',
  })
})

test('fills gaps with safe defaults', () => {
  const p = shapeProfile({ login: 'x' }, [])
  assert.equal(p.name, 'x')
  assert.equal(p.bio, '')
  assert.equal(p.location, '')
  assert.equal(p.followers, 0)
  assert.equal(p.url, 'https://github.com/x')
  assert.deepEqual(p.repos, [])
  assert.equal(shapeProfile({ login: 'x' }, [repo('n', 1, { description: null, language: null })]).repos[0].description, '')
})
