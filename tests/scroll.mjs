import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fractionShown, billCounts } from '../src/scroll.ts'

test('고정 머리글 뒤와 화면 밖에서는 진행하지 않고 화면 진입량에 비례한다', () => {
  assert.equal(fractionShown(-210, 280, 70, 750), 0)
  assert.equal(fractionShown(750, 300, 70, 750), 0)
  assert.equal(fractionShown(615, 300, 70, 750), 0.5)
  assert.equal(fractionShown(300, 300, 70, 750), 1)
  assert.equal(fractionShown(280, 0, 70, 750), 0)
  assert.equal(fractionShown(300, 600, 70, 440), fractionShown(300, 900, 70, 440))
})

test('처리 결과는 진행 중에도 원안과 수정의 합계와 일치한다', () => {
  for (let i = 0; i <= 100; i++) {
    const [count, original, amended] = billCounts(i / 100, 49, 2)
    assert.equal(count, original + amended)
    assert.ok(amended >= 0 && amended <= 2)
  }
  assert.deepEqual(billCounts(1, 49, 2), [49, 47, 2])
  assert.deepEqual(billCounts(0, 0, 0), [0, 0, 0])
})
