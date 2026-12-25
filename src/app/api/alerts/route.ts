import { read } from '../../../server/store'
import { failure, json } from '../../../server/security'
export async function GET() {
  try {
    return json({ updates: (await read()).state.updates })
  } catch (e) {
    return failure(e)
  }
}
