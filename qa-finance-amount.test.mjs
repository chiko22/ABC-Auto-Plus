import {test} from 'node:test'
import assert from 'node:assert/strict'
import {parseRubles} from './src/finance-amount.ts'

test('whole rubles, space separators, and optional blank fields', () => {
 for (const raw of ['1234567','1 234 567','1\u00a0234\u00a0567','1\u202f234\u202f567','  1 234 567  ']) {
  assert.equal(parseRubles(raw),1234567,raw)
 }
 for (const raw of ['','0','   ']) assert.equal(parseRubles(raw),0)
 assert.equal(parseRubles('999 999 999'),999999999)
})

test('reject rather than reinterpret signs, fractions, units and overflow', () => {
 for (const raw of ['-300000','−300000','+300000','100,50','100.50','1e5','100 ₽','1\n00','1\t00','1234567890']) {
  assert.equal(parseRubles(raw),null,raw)
 }
 assert.equal(parseRubles('99 999 999',8),99999999)
 assert.equal(parseRubles('999 999 999',8),null)
})
