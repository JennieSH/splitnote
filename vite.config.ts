import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join, sep } from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

/** 建置完成後，依實際輸出的檔案產生 sw.js；內容有變，快取版本就會跟著變。 */
const serviceWorker = (): Plugin => ({
  name: 'splitnote-service-worker',
  apply: 'build',
  writeBundle({ dir }) {
    if (!dir) return
    const template = readFileSync(
      new URL('./src/sw.js', import.meta.url),
      'utf8'
    )
    const files = readdirSync(dir, { recursive: true, encoding: 'utf8' })
      .filter((file) => statSync(join(dir, file)).isFile())
      // 安裝用的圖示不影響離線使用，不佔快取空間
      .filter((file) => file !== 'sw.js' && !file.endsWith('.png'))
      .sort()

    const hash = createHash('sha256').update(template)
    for (const file of files)
      hash.update(file).update(readFileSync(join(dir, file)))

    const urls = files.map((file) =>
      file === 'index.html' ? './' : `./${file.split(sep).join('/')}`
    )
    writeFileSync(
      join(dir, 'sw.js'),
      template
        .replace('__VERSION__', hash.digest('hex').slice(0, 12))
        .replace('__FILES__', JSON.stringify(urls))
    )
  },
})

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), serviceWorker()],
})
