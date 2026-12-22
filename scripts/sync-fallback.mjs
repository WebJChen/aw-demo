/**
 * gh-pages fallback：同步 nav + 全部州（与 split/ 一致）。注意：fallback 内容会进入公开静态包
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const fallbackDir = path.join(root, 'src', 'data', 'fallback')
const splitDir = path.join(root, 'src', 'data', 'split')
// 全部州：以 split/nav.json 中的 region path 为准
const DEMO_STATES = JSON.parse(fs.readFileSync(path.join(splitDir, 'nav.json'), 'utf8').replace(/^\uFEFF/, ''))
  .map((r) => String(r?.path || '').trim())
  .filter(Boolean)

function copyFile(sourcePath, targetPath) {
  if (!fs.existsSync(sourcePath)) {
    console.warn(`[sync-fallback] skip (missing): ${path.relative(root, sourcePath)}`)
    return
  }
  fs.mkdirSync(path.dirname(targetPath), { recursive: true })
  fs.copyFileSync(sourcePath, targetPath)
  console.log(`[sync-fallback] ${path.relative(root, sourcePath)} -> ${path.relative(root, targetPath)}`)
}

function copyDirJsonFiles(sourceDir, targetDir) {
  if (!fs.existsSync(sourceDir)) return
  for (const name of fs.readdirSync(sourceDir)) {
    if (!name.endsWith('.json')) continue
    copyFile(path.join(sourceDir, name), path.join(targetDir, name))
  }
}

const COPY_PAIRS = [
  [path.join(splitDir, 'nav.json'), path.join(fallbackDir, 'nav.json')],
  [path.join(splitDir, 'wine-subnav.json'), path.join(fallbackDir, 'wine-subnav.json')],
  [path.join(splitDir, 'shard-manifest.json'), path.join(fallbackDir, 'shard-manifest.json')],
  [path.join(splitDir, 'catalog', 'search-manifest.json'), path.join(fallbackDir, 'catalog', 'search-manifest.json')],
]

for (const state of DEMO_STATES) {
  COPY_PAIRS.push(
    [path.join(splitDir, 'item', `${state}.json`), path.join(fallbackDir, 'item', `${state}.json`)],
    [path.join(splitDir, 'wine', `${state}.json`), path.join(fallbackDir, 'wine', `${state}.json`)]
  )
}

for (const [sourcePath, targetPath] of COPY_PAIRS) {
  copyFile(sourcePath, targetPath)
}

// 二级分片：各州 subNav 块 + 搜索分片
for (const state of DEMO_STATES) {
  copyDirJsonFiles(path.join(splitDir, 'item', state), path.join(fallbackDir, 'item', state))
  copyDirJsonFiles(path.join(splitDir, 'wine', state), path.join(fallbackDir, 'wine', state))

  const searchDir = path.join(splitDir, 'catalog', 'search', state)
  if (fs.existsSync(searchDir)) {
    copyDirJsonFiles(searchDir, path.join(fallbackDir, 'catalog', 'search', state))
  }
  for (const suffix of ['item', 'wine']) {
    copyFile(
      path.join(splitDir, 'catalog', 'search', `${state}-${suffix}.json`),
      path.join(fallbackDir, 'catalog', 'search', `${state}-${suffix}.json`)
    )
  }
}

console.log(`[sync-fallback] states=${DEMO_STATES.join(', ')}`)
