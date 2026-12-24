import type { Product } from '../../shared/data'
import type { LocalizedProductCopy, UIStrings } from './translationsTypes'

const DYNAMIC_UI_CACHE_PREFIX = 'autozpro_ui_tr_v1_'
const DYNAMIC_PROD_CACHE_PREFIX = 'autozpro_prod_tr_v1_'

// Map ISO code to Google Translate API target parameter when they differ
function apiTargetLang(code: string): string {
  if (code === 'he') return 'iw'
  if (code === 'zh') return 'zh-CN'
  return code
}

async function translateBatch(texts: string[], targetLang: string): Promise<string[]> {
  if (!texts.length) return texts
  const SEP = '\n⟦AZP⟧\n'
  const results: string[] = new Array(texts.length)

  // Process in chunks under ~1800 chars per GET request for reliability
  let start = 0
  while (start < texts.length) {
    let end = start
    let totalLen = 0
    while (end < texts.length && (end === start || totalLen + texts[end].length + SEP.length < 1600)) {
      totalLen += texts[end].length + SEP.length
      end++
    }
    const slice = texts.slice(start, end)
    // Preserve {amount} placeholders across machine translation
    const protectedSlice = slice.map((s) => s.replace(/\{amount\}/g, '__AZP_AMT__'))
    const q = encodeURIComponent(protectedSlice.join(SEP))
    const tl = encodeURIComponent(apiTargetLang(targetLang))
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${tl}&dt=t&q=${q}`

    const controller = new AbortController()
    const timer = window.setTimeout(() => controller.abort(), 5000)
    const res = await fetch(url, { signal: controller.signal })
    window.clearTimeout(timer)
    if (!res.ok) throw new Error('Translation request failed')

    const data = (await res.json()) as [Array<[string, string]>, ...unknown[]]
    const combined = (data[0] || []).map((seg) => seg[0] || '').join('')
    const parts = combined.split(/\s*⟦\s*AZP\s*⟧\s*/g)

    for (let idx = 0; idx < slice.length; idx++) {
      const translated = (parts[idx] ?? slice[idx]).trim()
      results[start + idx] = translated.replace(/__AZP_AMT__/g, '{amount}')
    }
    start = end
  }

  return results
}

function collectLeafStrings(obj: unknown, path: string[] = [], out: Array<{ path: string[]; value: string }> = []) {
  if (typeof obj === 'string') {
    out.push({ path, value: obj })
  } else if (Array.isArray(obj)) {
    obj.forEach((item, i) => collectLeafStrings(item, [...path, String(i)], out))
  } else if (obj && typeof obj === 'object') {
    for (const [k, v] of Object.entries(obj)) {
      if (k === 'products') continue
      collectLeafStrings(v, [...path, k], out)
    }
  }
  return out
}

function cloneWithLeaves<T>(template: T, leaves: Array<{ path: string[]; value: string }>, translated: string[]): T {
  const clone = JSON.parse(JSON.stringify(template)) as Record<string, unknown>
  leaves.forEach((leaf, idx) => {
    let cursor: Record<string, unknown> | unknown[] = clone
    for (let i = 0; i < leaf.path.length - 1; i++) {
      const key = leaf.path[i]
      cursor = (cursor as Record<string, unknown>)[key] as Record<string, unknown> | unknown[]
    }
    const lastKey = leaf.path[leaf.path.length - 1]
    ;(cursor as Record<string, unknown>)[lastKey] = translated[idx] || leaf.value
  })
  return clone as T
}

export function loadCachedDynamicUI(langCode: string): UIStrings | null {
  try {
    const raw = localStorage.getItem(`${DYNAMIC_UI_CACHE_PREFIX}${langCode}`)
    return raw ? (JSON.parse(raw) as UIStrings) : null
  } catch {
    return null
  }
}

export function loadCachedDynamicProducts(langCode: string): Record<number, LocalizedProductCopy> | null {
  try {
    const raw = localStorage.getItem(`${DYNAMIC_PROD_CACHE_PREFIX}${langCode}`)
    return raw ? (JSON.parse(raw) as Record<number, LocalizedProductCopy>) : null
  } catch {
    return null
  }
}

export async function translateStorefrontToLanguage(
  langCode: string,
  englishStrings: UIStrings,
  products: Product[],
): Promise<{ ui: UIStrings; products: Record<number, LocalizedProductCopy> } | null> {
  const cachedUi = loadCachedDynamicUI(langCode)
  const cachedProds = loadCachedDynamicProducts(langCode)
  if (cachedUi && cachedProds) {
    return { ui: cachedUi, products: cachedProds }
  }

  try {
    const uiLeaves = collectLeafStrings(englishStrings)
    const prodTexts: string[] = []
    products.forEach((p) => {
      prodTexts.push(p.name, p.fit, p.description)
    })

    const [translatedUiLeaves, translatedProdFlat] = await Promise.all([
      cachedUi
        ? Promise.resolve(collectLeafStrings(cachedUi).map((l) => l.value))
        : translateBatch(
            uiLeaves.map((l) => l.value),
            langCode,
          ),
      cachedProds
        ? Promise.resolve([] as string[])
        : translateBatch(prodTexts, langCode),
    ])

    const ui = cachedUi || cloneWithLeaves(englishStrings, uiLeaves, translatedUiLeaves)
    let productMap: Record<number, LocalizedProductCopy> = cachedProds || {}

    if (!cachedProds && translatedProdFlat.length === products.length * 3) {
      productMap = {}
      products.forEach((p, idx) => {
        productMap[p.id] = {
          name: translatedProdFlat[idx * 3] || p.name,
          fit: translatedProdFlat[idx * 3 + 1] || p.fit,
          description: translatedProdFlat[idx * 3 + 2] || p.description,
        }
      })
    }

    try {
      localStorage.setItem(`${DYNAMIC_UI_CACHE_PREFIX}${langCode}`, JSON.stringify(ui))
      localStorage.setItem(`${DYNAMIC_PROD_CACHE_PREFIX}${langCode}`, JSON.stringify(productMap))
    } catch {
      // Ignore quota errors
    }

    return { ui, products: productMap }
  } catch {
    return null
  }
}
