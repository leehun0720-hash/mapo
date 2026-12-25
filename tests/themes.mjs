import { test } from 'node:test'
import assert from 'node:assert/strict'
import { theme, palettes, motionFrom, paletteFrom } from '../src/themes.ts'

test('선택하지 않았거나 알 수 없는 디자인 값이면 화이트(A)로 표시한다', () => {
  for (const value of [undefined, null, '', 'invalid', ['b']]) {
    assert.equal(theme(value), 'a')
  }
})

test('기기에 저장한 디자인과 시안 미리보기 선택을 유지한다', () => {
  for (const value of ['a', 'b', 'c']) {
    assert.equal(theme(value), value)
  }
})

test('색상은 기존 화면 구성과 독립적으로 다섯 가지만 허용한다', () => {
  const keys = ['navy', 'blue', 'yellow', 'red', 'green']
  assert.deepEqual(
    palettes.map(([key]) => key),
    keys,
  )
  for (const key of keys) assert.equal(paletteFrom(key), key)
  for (const key of ['', 'lime', 'b', undefined, ['red']]) assert.equal(paletteFrom(key), 'navy')
})

test('애니메이션은 기본적으로 기기 설정을 따르고 켜기와 끄기를 구분한다', () => {
  for (const key of ['on', 'off', 'system']) assert.equal(motionFrom(key), key)
  for (const key of ['always', '', null, undefined]) assert.equal(motionFrom(key), 'system')
})
