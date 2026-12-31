import test from 'node:test'
import assert from 'node:assert/strict'
import {mask} from '../src/mask.ts'
test('contact masking preserves source offsets and words',()=>{
 const s='🎥 user@example.org +91 98765 43210 or studio@upi. No music.'
 const m=mask(s)
 assert.equal(Array.from(m).length,Array.from(s).length)
 assert.ok(!m.includes('@')&&!m.includes('98765')&&m.includes('No music.'))
})
