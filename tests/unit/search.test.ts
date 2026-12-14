import { describe, expect, test } from 'bun:test'
import { createPagefindLoader, createSearchSession, rankTitles, SEARCH_RESULT_LIMIT } from '../../docs/.vitepress/theme/utils/search.ts'
import type { PagefindBrowser, SearchResult } from '../../docs/.vitepress/theme/utils/search.ts'

const result: SearchResult = { url: '/adaway', excerpt: '<mark>AdAway</mark>', meta: { title: 'AdAway' } }

function engineWithResults(results: SearchResult[]): PagefindBrowser {
  return {
    init: async () => {},
    destroy: async () => {},
    options: async () => {},
    search: async () => ({ results: results.map((data, id) => ({ id: String(id), data: async () => data })) })
  }
}

describe('search ranking', () => {
  test('exact and focused prefix titles beat incidental mentions', () => {
    const titles = ['Android Ad Blocking Guide', 'AdAway Helper', 'AdAway']
      .map((title) => ({ ...result, meta: { title } }))
    expect(rankTitles(titles, 'adaway')[0]!.meta.title).toBe('AdAway')
    expect(rankTitles(titles, 'AdAw')[0]!.meta.title).toBe('AdAway')
    expect(rankTitles(titles, 'hosts')).toEqual(titles)
  })

  test('word-internal title matches and description-only hits keep Pagefind order', () => {
    // "integrity" appears inside these titles but none starts with it, so
    // nothing is promoted: partial matches follow Pagefind's relevance order.
    const titles = ['Play Integrity Alert', 'Noogle Magisk', 'Root Managers, Zygisk & Root Hiding']
      .map((title) => ({ ...result, meta: { title } }))
    expect(rankTitles(titles, 'integrity')).toEqual(titles)
    const described = { ...result, meta: { title: 'Canta' }, excerpt: 'uninstall apps using <mark>Shizuku</mark>' }
    expect(rankTitles([described], 'shizuku')).toEqual([described])
  })

  test('special-character technical queries match normalized titles', () => {
    const cpp = { ...result, meta: { title: 'C++' } }
    const guide = { ...result, meta: { title: 'C++ Tutorials' } }
    expect(rankTitles([guide, cpp], 'C++')[0]!.meta.title).toBe('C++')
    expect(rankTitles([{ ...result, meta: { title: 'Noogle Magisk' } }, cpp], 'c++')[0]!.meta.title).toBe('C++')
    const next = { ...result, meta: { title: 'Zygisk Next' } }
    expect(rankTitles([{ ...result, meta: { title: 'Zygisk' } }, next], 'Zygisk Next')[0]!.meta.title).toBe('Zygisk Next')
  })
})

describe('search session', () => {
  test('promotes an exact title beyond the display cap and caps results at the limit', async () => {
    const filler = Array.from({ length: 30 }, (_, index) => ({ ...result, meta: { title: `Filler ${index}` } }))
    // The exact title sits at position 21, outside the first 18 results.
    const engine = engineWithResults([...filler.slice(0, 20), { ...result, meta: { title: 'Magisk' } }, ...filler.slice(20)])
    const found = await createSearchSession().run(engine, 'Magisk')
    expect(found![0]!.meta.title).toBe('Magisk')
    expect(found).toHaveLength(SEARCH_RESULT_LIMIT)
    // Remaining results keep Pagefind's original relevance order.
    expect(found![1]!.meta.title).toBe('Filler 0')
    expect(found![SEARCH_RESULT_LIMIT - 1]!.meta.title).toBe('Filler 16')
  })

  test('includes exact titles found within Pagefind’s observed top 60', async () => {
    const filler = Array.from({ length: 59 }, (_, index) => ({ ...result, meta: { title: `Filler ${index}` } }))
    const exact = { ...result, meta: { title: 'Target' } }
    const engine = engineWithResults([...filler.slice(0, 54), exact, ...filler.slice(54)])
    const found = await createSearchSession().run(engine, 'Target')
    expect(found![0]!.meta.title).toBe('Target')
  })

  test('a smaller result set is returned in full, in relevance order', async () => {
    const pool = Array.from({ length: 10 }, (_, index) => ({ ...result, meta: { title: `Module ${index}` } }))
    const found = await createSearchSession().run(engineWithResults(pool), 'module')
    expect(found?.map((entry) => entry.meta.title)).toEqual(Array.from({ length: 10 }, (_, index) => `Module ${index}`))
  })

  test('ignores older search completions', async () => {
    const first = Promise.withResolvers<{ results: [] }>()
    const engine: PagefindBrowser = { init: async () => {}, destroy: async () => {}, options: async () => {}, search: (query) => query === 'old' ? first.promise : Promise.resolve({ results: [{ id: 'new', data: async () => result }] }) }
    const session = createSearchSession()
    const old = session.run(engine, 'old')
    expect(await session.run(engine, 'new')).toEqual([result])
    first.resolve({ results: [] })
    expect(await old).toBeNull()
  })

  test('ignores stale fragment fetches and cancels on empty queries', async () => {
    const fragment = Promise.withResolvers<SearchResult>()
    const engine: PagefindBrowser = { init: async () => {}, destroy: async () => {}, options: async () => {}, search: async () => ({ results: [{ id: 'old', data: () => fragment.promise }] }) }
    const session = createSearchSession()
    const old = session.run(engine, 'old')
    await Promise.resolve()
    expect(await session.run(engine, '  ')).toEqual([])
    fragment.resolve(result)
    expect(await old).toBeNull()
    const canceled = session.run(engine, 'cancel')
    session.cancel()
    expect(await canceled).toBeNull()
  })
})

describe('pagefind loader', () => {
  test('concurrent loads share one import and one initialization; reset re-imports', async () => {
    let imports = 0
    let inits = 0
    const loader = createPagefindLoader(() => {
      imports++
      return Promise.resolve({
        init: async () => { inits++ },
        destroy: async () => {},
        options: async () => {},
        search: async () => ({ results: [] })
      })
    })
    const [first, second] = await Promise.all([loader.load('/'), loader.load('/')])
    expect(first).toBe(second)
    expect(imports).toBe(1)
    expect(inits).toBe(1)
    await loader.load('/')
    expect(imports).toBe(1)
    expect(inits).toBe(1)
    await loader.reset()
    await loader.load('/')
    expect(imports).toBe(2)
    expect(inits).toBe(2)
  })

  test('a failed initialization clears the cache and the next load retries', async () => {
    let inits = 0
    const loader = createPagefindLoader(() => Promise.resolve({
      init: async () => { if (++inits === 1) throw new Error('pagefind-entry.json failed') },
      destroy: async () => {},
      options: async () => {},
      search: async () => ({ results: [] })
    }))
    await expect(loader.load('/')).rejects.toThrow('pagefind-entry.json failed')
    await loader.load('/')
    expect(inits).toBe(2)
  })
})

test('a late rejected import cannot evict a fresh engine; reset destroys the active instance', async () => {
  const first = Promise.withResolvers<PagefindBrowser>()
  const paths: string[] = []
  let destroyed = 0
  const engine: PagefindBrowser = {
    init: async () => {}, options: async () => {},
    destroy: async () => { destroyed++ }, search: async () => ({ results: [] })
  }
  const loader = createPagefindLoader((path) => {
    paths.push(path)
    return paths.length === 1 ? first.promise : Promise.resolve(engine)
  })
  const failure = new Error('old request failed')
  const old = loader.load('/android-root/').catch((error: unknown) => error)
  const reset = loader.reset()
  expect(await loader.load('/android-root/')).toBe(engine)
  first.reject(failure)
  await reset
  expect(await old).toBe(failure)
  expect(await loader.load('/android-root/')).toBe(engine)
  expect(paths).toEqual(['/android-root/pagefind/pagefind.js', '/android-root/pagefind/pagefind.js?retry=2'])
  await loader.reset()
  expect(destroyed).toBe(1)
})
