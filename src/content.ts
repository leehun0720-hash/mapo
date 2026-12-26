import type { Activity, Update, Task, Receipt } from './alerts'
import type { AccessEvent } from './access'
export const stages = ['확인 중', '추진 중', '완료', '보류']
export const models = ['openai/gpt-4.1-mini', 'openai/gpt-4.1-nano', 'google/gemini-2.5-flash-lite']
export type Entry = {
  id: string
  kind: 'post' | 'popup' | 'pledge'
  pledge?: { member: string; stage: string; checked: string; proof: string }
  title: string
  body: string
  link: string
  enabled: boolean
  start: string
  end: string
  updated: string
  file: null | { name: string; type: string; key: string }
}
export type Settings = {
  enabled: boolean
  provider: 'gateway' | 'openai'
  model: string
  limit: number
}
export type Dashboard = {
  tasks: Task[]
  activity: Activity[]
  updates: Update[]
  receipt?: Receipt
  revision: string
  entries: Entry[]
  settings: Settings
  hasKey: boolean
  cloud: boolean
  used: number
  today: string
  access: AccessEvent[]
  sessions: number
}
export type Answer = {
  answer: string
  sources: { title: string; url: string; date: string }[]
  ai: boolean
}
export const today = () => new Date(Date.now() + 9 * 3600_000).toISOString().slice(0, 10)
export const statusOf = (e: Entry, day = today()) =>
  !e.enabled ? '비공개' : e.start > day ? '예약' : e.end && e.end < day ? '종료' : '공개'
export const fileUrl = (item: Entry) =>
  '/api/files/' + item.id + '?v=' + encodeURIComponent(item.updated)
