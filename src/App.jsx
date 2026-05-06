import { useEffect, useState } from 'react'

const API = 'https://api.freeapi.app/api/v1/public/meals'

function parseTags(tags) {
  if (!tags || typeof tags !== 'string') return []
  return tags
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean)
}

function getIngredients(meal) {
  const items = []
  for (let i = 1; i <= 20; i += 1) {
    const raw = meal[`strIngredient${i}`]
    if (raw == null) continue
    const ing = String(raw).trim()
    if (!ing) continue
    const measRaw = meal[`strMeasure${i}`]
    const meas =
      measRaw != null && String(measRaw).trim() ? String(measRaw).trim() : ''
    items.push({ ing, meas })
  }
  return items
}

function MealCard({ meal }) {
  const title = meal.strMeal ?? 'Untitled'
  const tags = parseTags(meal.strTags)
  const ingredients = getIngredients(meal)

  return (
    <li className="flex flex-col overflow-hidden rounded-2xl border border-amber-900/10 bg-white shadow-sm ring-1 ring-black/5">
      <div className="relative aspect-[4/3] bg-amber-50">
        <img
          src={meal.strMealThumb}
          alt={title ? `Photo of ${title}` : ''}
          className="size-full object-cover"
          loading="lazy"
        />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 to-transparent px-3 pb-2 pt-10">
          <p className="text-[11px] font-medium uppercase tracking-wide text-amber-100/90">
            {meal.strCategory}
            {meal.strArea ? ` · ${meal.strArea}` : ''}
          </p>
          <h2 className="text-base font-semibold leading-snug text-white drop-shadow-sm">
            {title}
          </h2>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4 text-left">
        {tags.length > 0 && (
          <ul className="flex flex-wrap gap-1.5" aria-label="Tags">
            {tags.slice(0, 6).map((tag) => (
              <li
                key={tag}
                className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-900/80"
              >
                {tag}
              </li>
            ))}
          </ul>
        )}

        {meal.strInstructions && (
          <p className="line-clamp-4 text-xs leading-relaxed text-neutral-600">
            {meal.strInstructions.replace(/\r\n/g, '\n').replace(/\n+/g, ' ')}
          </p>
        )}

        {ingredients.length > 0 && (
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wide text-neutral-400">
              Ingredients ({ingredients.length})
            </p>
            <ul className="mt-1.5 space-y-1 text-xs text-neutral-700">
              {ingredients.slice(0, 5).map((row) => (
                <li key={row.ing} className="flex gap-2">
                  <span className="shrink-0 text-neutral-500">
                    {row.meas || '—'}
                  </span>
                  <span className="min-w-0">{row.ing}</span>
                </li>
              ))}
              {ingredients.length > 5 && (
                <li className="text-neutral-500">
                  +{ingredients.length - 5} more…
                </li>
              )}
            </ul>
          </div>
        )}

        <div className="mt-auto flex flex-wrap gap-2 border-t border-neutral-100 pt-3">
          {meal.strYoutube && (
            <a
              href={meal.strYoutube}
              className="rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-1.5 text-xs font-medium text-neutral-800 transition hover:bg-neutral-100"
              target="_blank"
              rel="noreferrer"
            >
              Watch
            </a>
          )}
          {meal.strSource && (
            <a
              href={meal.strSource}
              className="rounded-lg border border-amber-200 bg-amber-50/80 px-3 py-1.5 text-xs font-medium text-amber-950 transition hover:bg-amber-100"
              target="_blank"
              rel="noreferrer"
            >
              Source
            </a>
          )}
        </div>
      </div>
    </li>
  )
}

export default function App() {
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [data, setData] = useState(null)

  useEffect(() => {
    let cancelled = false

    ;(async () => {
      setLoading(true)
      setError(null)
      try {
        const res = await fetch(`${API}?page=${page}`)
        if (!res.ok) throw new Error('Could not load meals.')
        const body = await res.json()
        if (cancelled) return
        if (body.statusCode !== 200 || !body.data) {
          throw new Error('Unexpected response from server.')
        }
        setData(body.data)
      } catch (e) {
        if (!cancelled)
          setError(e.message ?? 'Something went wrong.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()

    return () => {
      cancelled = true
    }
  }, [page])

  const meals = data?.data ?? []
  const totalPages = data?.totalPages ?? 1

  return (
    <div className="min-h-screen bg-stone-50 text-neutral-900">
      <header className="border-b border-amber-900/10 bg-white px-4 py-5 shadow-sm">
        <h1 className="text-xl font-semibold tracking-tight text-amber-950">
          Meals
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-neutral-600">
          Browse recipes from the{' '}
          <a
            href="https://api.freeapi.app/api/v1/public/meals"
            className="font-medium text-amber-800 underline decoration-amber-300 underline-offset-2 hover:text-amber-900"
            target="_blank"
            rel="noreferrer"
          >
            FreeAPI meals
          </a>{' '}
          catalog—category, cuisine, tags, and a quick ingredient preview on
          every card.
        </p>
        {data && (
          <p className="mt-2 text-sm text-neutral-500">
            Page {data.page} of {totalPages} · {data.totalItems} meals
          </p>
        )}
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        {loading && (
          <p className="text-sm text-neutral-600">Loading…</p>
        )}
        {error && (
          <p className="text-sm text-red-600" role="alert">
            {error}
          </p>
        )}

        {!loading && !error && (
          <>
            <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {meals.map((m) => (
                <MealCard key={m.id ?? m.idMeal} meal={m} />
              ))}
            </ul>

            <nav
              className="mt-8 flex items-center justify-center gap-3 text-sm"
              aria-label="Pages"
            >
              <button
                type="button"
                disabled={!data?.previousPage}
                onClick={() => setPage((n) => Math.max(1, n - 1))}
                className="rounded-lg border border-neutral-300 bg-white px-4 py-2 font-medium shadow-sm transition hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>
              <span className="text-neutral-600">
                {page} / {totalPages}
              </span>
              <button
                type="button"
                disabled={!data?.nextPage}
                onClick={() => setPage((n) => n + 1)}
                className="rounded-lg border border-neutral-300 bg-white px-4 py-2 font-medium shadow-sm transition hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </nav>
          </>
        )}
      </main>
    </div>
  )
}
