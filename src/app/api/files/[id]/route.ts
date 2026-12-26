import { type NextRequest } from 'next/server'
import { loadFile, read } from '../../../../server/store'
import { signedIn, failure, json } from '../../../../server/security'
import { statusOf } from '../../../../content'
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const id = (await params).id
    const e = (await read()).state.entries.find((e) => e.id === id)
    if (!e?.file || (statusOf(e) !== '공개' && !(await signedIn(req))))
      return json({ error: '파일이 없습니다.' }, 404)
    const f = await loadFile(e.file.key)
    if (!f) return json({ error: '파일이 없습니다.' }, 404)
    return new Response(new Uint8Array(f.data), {
      headers: {
        'Content-Type': e.file.type,
        'Cache-Control': 'private, no-store',
        'X-Content-Type-Options': 'nosniff',
        'Content-Security-Policy': "default-src 'none'; sandbox",
        'Content-Disposition':
          (e.file.type === 'application/pdf' ? 'attachment' : 'inline') +
          "; filename*=UTF-8''" +
          encodeURIComponent(e.file.name),
      },
    })
  } catch (e) {
    return failure(e)
  }
}
