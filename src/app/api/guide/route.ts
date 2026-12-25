import { type NextRequest } from 'next/server'
import { failure, json, readInput, sameSite, throttle } from '../../../server/security'
import { read, visible, takeCredit, Problem } from '../../../server/store'
import { retrieve, complete } from '../../../server/ai'
export async function POST(req: NextRequest) {
  try {
    sameSite(req)
    throttle(req, 'guide', 12, 60)
    const q = (await readInput(req, 4096)).question
    if (typeof q !== 'string' || !q.trim() || q.length > 300)
      throw new Problem('질문은 1~300자로 입력하세요.')
    if (/\d{2,3}[- .]?\d{3,4}[- .]?\d{4}|\d{6}[- ]?\d{7}|\S+@\S+\.\S+/.test(q))
      throw new Problem('연락처 등 개인정보를 지우고 다시 질문해 주세요.')
    const record = await read().catch(() => null)
    const refs = retrieve(q.trim(), record ? visible(record.state) : [], record?.state.updates)
    const sources = refs.map(({ title, url, date }) => ({ title, url, date }))
    if (!refs.length)
      return json({
        ai: false,
        answer:
          '수록 자료에서 답을 찾지 못했습니다. 동 이름이나 의안명 등 핵심 단어를 넣어 다시 질문해 주세요.',
        sources: [],
      })
    if (record?.state.settings.enabled) {
      const { settings, secret } = record.state
      try {
        if (await takeCredit(settings.limit))
          return json({
            ai: true,
            answer: await complete(settings, secret, q.trim(), refs),
            sources,
          })
      } catch (e) {
        console.warn('Guide fallback', e instanceof Problem ? e.message : 'Connection unavailable')
      }
    }
    return json({ ai: false, answer: refs[0].text, sources })
  } catch (e) {
    return failure(e)
  }
}
