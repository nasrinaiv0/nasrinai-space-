import { createHash } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import http from 'node:http'

const file = new URL('../public/assets/movo-guide-v3.mp4', import.meta.url)
const sha256 = '003305e91fe7551068d5771594851dfd193c806e9c80b499256cf4f03bcdd13d'
const matchesGuide = data => createHash('sha256').update(data).digest('hex') === sha256

async function prepareGuide() {
  try {
    if (matchesGuide(await readFile(file))) return
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
  }

  // The captions and chapter timestamps are specific to this recording.
  http.setGlobalProxyFromEnv?.()
  const sources = [
    'https://raw.githubusercontent.com/nasrinaiv0/movo/6febd31f317e8cf504d2fee2f434811f31258c22/public/movo-guide-v3.mp4',
    'https://movo.nasrinai.com/movo-guide-v3.mp4',
  ]
  for (const url of sources) {
    try {
      const response = await fetch(url, {signal: AbortSignal.timeout(90000)})
      if (!response.ok) throw new Error('HTTP ' + response.status)
      const data = Buffer.from(await response.arrayBuffer())
      if (!matchesGuide(data)) throw new Error('Unexpected guide checksum')
      await writeFile(file, data)
      console.log('Verified MOVO video guide')
      return
    } catch (error) {
      console.warn(new URL(url).host, error.message)
    }
  }
  throw new Error('Unable to fetch the verified MOVO guide. See README.md for offline setup.')
}

await prepareGuide()
