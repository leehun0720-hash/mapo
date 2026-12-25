import { randomUUID } from 'node:crypto'
import {
  indexedBills,
  states,
  teams,
  validSource,
  isDecided,
  type Update,
  type Task,
} from '../alerts'
import { today } from '../content'
import { data } from '../model'
import { Problem } from './store'

type Fields = (name: string) => string
export function validDay(s: string) {
  return (
    /^\d{4}-\d\d-\d\d$/.test(s) &&
    Number.isFinite(Date.parse(s)) &&
    new Date(s).toISOString().slice(0, 10) === s
  )
}
export function editTask(tasks: Task[], field: Fields) {
  const id = field('id'),
    title = field('title'),
    due = field('due'),
    team = field('team'),
    op = field('op')
  const old = tasks.find((t) => t.id === id)
  if (id && !old) throw new Problem('업무를 찾을 수 없습니다.', 404)
  if (op === 'delete' && old) return tasks.filter((t) => t.id !== id)
  if (op === 'toggle' && old) return tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
  if (op !== 'save' || !validDay(due) || !teams.includes(team) || !title || title.length > 80)
    throw new Problem('업무명과 담당, 기한을 확인하세요.')
  if (!id && tasks.length >= 200) throw new Problem('완료된 업무를 정리해 주세요.')
  return [
    { title, due, team, id: id || randomUUID(), done: old?.done || false },
    ...tasks.filter((t) => t.id !== id),
  ]
}
export function announcement(updates: Update[], field: Fields): Update {
  const url = field('url'),
    result = field('result'),
    note = field('note'),
    decided = field('decided')
  if (
    !validSource(url) ||
    !states.includes(result) ||
    field('confirmed') !== 'yes' ||
    !note ||
    note.length > 240
  )
    throw new Problem('공식 의안 상세 주소와 알림 내용, 원문 확인 여부를 확인하세요.')
  const current = indexedBills(data.bills, updates).find((b) => b.url === url)
  const billNo = field('billNo'),
    title = field('title'),
    proposed = field('proposed')
  if (
    !current &&
    (!/^\d{1,6}-\d{1,6}$/.test(billNo) ||
      !title ||
      title.length > 200 ||
      !validDay(proposed) ||
      proposed > today())
  )
    throw new Problem('의안번호, 제목과 제안일을 확인하세요.')
  if (!!current !== (field('mode') === 'existing'))
    throw new Problem('동일 원문이 이미 있는지 확인하고 의안을 다시 선택하세요.')
  const base = current || {
    url,
    title,
    billNo,
    proposedAt: proposed.replaceAll('-', '.'),
    proposer: '',
    committee: '',
  }
  if (
    isDecided(result)
      ? !validDay(decided) || decided > today() || decided < base.proposedAt.replaceAll('.', '-')
      : !!decided
  )
    throw new Problem('처리일은 제안일 이후부터 오늘까지 입력하세요. 미결 의안은 비워 주세요.')
  const decidedAt = decided.replaceAll('-', '.')
  if (current?.result === result && current.decidedAt === decidedAt)
    throw new Problem('상태와 처리일에 변동이 없어 중복 알림을 막았습니다.', 409)
  return {
    seq: (updates[0]?.seq || 0) + 1,
    at: new Date().toISOString(),
    bill: { ...base, decidedAt, result },
    note,
  }
}
