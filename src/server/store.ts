import { put, get, del, head, BlobNotFoundError } from '@vercel/blob'
import { mkdir, readFile, writeFile, rename, unlink } from 'node:fs/promises'
import path from 'node:path'
import { randomUUID, createHash, randomBytes, createCipheriv, createDecipheriv } from 'node:crypto'
import { type Entry, type Settings, type Dashboard, models, statusOf, today } from '../content'

export class Problem extends Error {
  constructor(
    message: string,
    public status = 400,
  ) {
    super(message)
  }
}
export const cloud = !!process.env.BLOB_READ_WRITE_TOKEN
const folder = path.join(process.cwd(), '.mapoe-data')
function local(name: string) {
  if (process.env.VERCEL || name.includes('/') || name.includes('..'))
    throw new Problem('저장소 연결이 필요합니다.', 503)
  return path.join(folder, name)
}
const hash = (b: Buffer) => createHash('sha256').update(b).digest('hex')
// Pass forUpdate when the result will be written back. The ETag of a download can differ from the
// stored one, so conditional writes need the value from head(). Reading it first keeps this safe:
// a change in between makes the write fail instead of being overwritten.
export async function loadFile(name: string, forUpdate = false) {
  if (cloud) {
    const pathname = 'content/' + name
    let etag = ''
    if (forUpdate)
      try {
        etag = (await head(pathname)).etag
      } catch (e) {
        if (e instanceof BlobNotFoundError) return null
        throw e
      }
    const obj = await get(pathname, { access: 'private', useCache: false })
    if (!obj) return null
    if (obj.statusCode !== 200) throw new Error('storage')
    return {
      data: Buffer.from(await new Response(obj.stream).arrayBuffer()),
      etag: etag || obj.blob.etag,
    }
  }
  try {
    const data = await readFile(local(name))
    return { data, etag: hash(data) }
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === 'ENOENT') return null
    throw e
  }
}
const conflict = () => new Problem('다른 변경 사항이 있습니다. 새로고침한 후 다시 시도하세요.', 409)
export async function write(name: string, b: Buffer, type: string, etag?: string) {
  if (cloud) {
    try {
      await put('content/' + name, b, {
        access: 'private',
        contentType: type,
        addRandomSuffix: false,
        allowOverwrite: !!etag,
        ifMatch: etag,
      })
    } catch (e) {
      if (e instanceof Error && /Precondition|already exists/i.test(e.name + ' ' + e.message))
        throw conflict()
      throw e
    }
    return
  }
  const file = local(name)
  await mkdir(folder, { recursive: true, mode: 0o700 })
  const lock = file + '.lock'
  try {
    await writeFile(lock, '', { flag: 'wx' })
  } catch {
    throw conflict()
  }
  try {
    if ((await loadFile(name))?.etag !== etag) throw conflict()
    await writeFile(file + '.tmp', b, { mode: 0o600 })
    await rename(file + '.tmp', file)
  } finally {
    await unlink(lock)
  }
}
export async function remove(name: string) {
  if (cloud) await del('content/' + name)
  else await unlink(local(name))
}
type State = Pick<Dashboard, 'tasks' | 'activity' | 'updates'> & {
  revision: string
  entries: Entry[]
  settings: Settings
  secret: string
}
const defaults = (): State => ({
  tasks: [],
  activity: [],
  updates: [],
  revision: '0',
  entries: [],
  settings: {
    enabled: true,
    provider: 'gateway',
    model: models.find((m) => m === process.env.AI_GATEWAY_MODEL) || models[0],
    limit: 100,
  },
  secret: '',
})
export async function read(forUpdate = false) {
  const f = await loadFile('state.json', forUpdate)
  const state: State = f ? { ...defaults(), ...JSON.parse(f.data.toString()) } : defaults()
  return { state, etag: f?.etag }
}
export async function save(state: State, etag: string | undefined, revision: string) {
  if (revision !== state.revision) throw conflict()
  state.revision = randomUUID()
  await write('state.json', Buffer.from(JSON.stringify(state)), 'application/json', etag)
}
export function visible(state: State) {
  return state.entries
    .filter((e) => statusOf(e) === '공개')
    .map((e) => ({ ...e, file: e.file ? { ...e.file, key: '' } : null }))
}
export async function publicData() {
  try {
    const { state } = await read()
    return { entries: visible(state), updates: state.updates }
  } catch {
    return { entries: [], updates: null }
  }
}
export async function published() {
  try {
    return visible((await read()).state)
  } catch {
    console.error('Public content unavailable')
    return []
  }
}
async function usage(forUpdate = false) {
  const f = await loadFile('usage.json', forUpdate)
  const current = f && JSON.parse(f.data.toString())
  return { day: today(), used: current?.day === today() ? Number(current.used) : 0, etag: f?.etag }
}
export async function takeCredit(limit: number) {
  const { day, used, etag } = await usage(true)
  if (used >= limit) return false
  await write(
    'usage.json',
    Buffer.from(JSON.stringify({ day, used: used + 1 })),
    'application/json',
    etag,
  )
  return true
}
export async function dashboard({
  tasks,
  activity,
  updates,
  revision,
  entries,
  settings,
  secret,
}: State): Promise<Omit<Dashboard, 'access' | 'sessions'>> {
  const receipt = updates.length
    ? await loadFile('receipt-' + updates[0].seq + '.json').catch(() => null)
    : null
  return {
    tasks,
    activity,
    updates,
    receipt: receipt ? JSON.parse(receipt.data.toString()) : undefined,
    revision,
    entries,
    settings,
    cloud,
    hasKey: !!secret,
    used: (await usage()).used,
    today: today(),
  }
}
function key() {
  const b = Buffer.from(process.env.MAPOE_DATA_KEY || '', 'base64')
  if (b.length !== 32) throw new Problem('서버 암호화 키를 확인하세요.', 503)
  return b
}
export function protect(api: string) {
  const iv = randomBytes(12),
    cipher = createCipheriv('aes-256-gcm', key(), iv)
  const b = Buffer.concat([cipher.update(api, 'utf8'), cipher.final()])
  return Buffer.concat([iv, cipher.getAuthTag(), b]).toString('base64')
}
export function reveal(value: string) {
  const b = Buffer.from(value, 'base64'),
    decipher = createDecipheriv('aes-256-gcm', key(), b.subarray(0, 12))
  decipher.setAuthTag(b.subarray(12, 28))
  return Buffer.concat([decipher.update(b.subarray(28)), decipher.final()]).toString('utf8')
}
