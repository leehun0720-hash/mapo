import type { NextRequest } from 'next/server'
import { json, failure, sameSite, readInput, throttle } from '../../../server/security'
import { pushKeys, register } from '../../../server/push'
export async function GET(req: NextRequest) {
  try {
    throttle(req, 'push-key', 30, 60)
    return json({ publicKey: (await pushKeys()).publicKey })
  } catch (e) {
    return failure(e)
  }
}
export async function POST(req: NextRequest) {
  try {
    sameSite(req)
    throttle(req, 'push', 25, 300)
    const input = await readInput(req, 10000)
    return json({ expires: await register(input) })
  } catch (e) {
    return failure(e)
  }
}
