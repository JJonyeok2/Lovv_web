/**
 * @file CityMapListPanel.tsx
 * @description List panel rendering search result cards of small cities when viewing results.
 * @author JJonyeok2
 * @lastModified 2026-07-15
 */

import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { type SmallCity } from './smallCities'
import { getVisibleMapThemes } from './mapCityFilters'

const CITY_RESULTS_PER_PAGE = 10

type CityMapListPanelProps = {
  filteredSmallCities: SmallCity[]
  activeCountryTotalCount: number
  selectedSmallCity: SmallCity | null
  onSelectCityFromList: (city: SmallCity) => void
}

export function CityMapListPanel({
  filteredSmallCities,
  activeCountryTotalCount,
  selectedSmallCity,
  onSelectCityFromList,
}: CityMapListPanelProps) {
  const [page, setPage] = useState(1)
  const totalPages = Math.max(1, Math.ceil(filteredSmallCities.length / CITY_RESULTS_PER_PAGE))
  const currentPage = Math.min(page, totalPages)
  const pageStartIndex = (currentPage - 1) * CITY_RESULTS_PER_PAGE
  const visibleCities = filteredSmallCities.slice(pageStartIndex, pageStartIndex + CITY_RESULTS_PER_PAGE)
  const firstVisibleResult = filteredSmallCities.length > 0 ? pageStartIndex + 1 : 0
  const lastVisibleResult = Math.min(pageStartIndex + visibleCities.length, filteredSmallCities.length)

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex shrink-0 items-baseline justify-between gap-3 border-b border-lv-line pb-3">
        <h3
          id="city-map-results-title"
          className="break-keep text-[18px] font-bold leading-7 text-lv-ink"
        >
          검색 결과
        </h3>
        <span className="text-[13px] font-medium text-lv-mute">
          {firstVisibleResult}-{lastVisibleResult} / {filteredSmallCities.length}
          {filteredSmallCities.length !== activeCountryTotalCount ? ` (전체 ${activeCountryTotalCount})` : ''}
        </span>
      </div>

      {filteredSmallCities.length > 0 ? (
        <ol
          aria-labelledby="city-map-results-title"
          data-testid="city-map-result-list"
          className="min-h-0 flex-1 content-start divide-y divide-lv-line overflow-y-auto max-xl:overflow-visible"
        >
          {visibleCities.map((city) => {
            const isSelected = city.id === selectedSmallCity?.id
            const visibleThemes = getVisibleMapThemes(city.themes)
            const festivalCount = city.festivalCount ?? city.festivals?.length ?? 0

            return (
              <li key={`result-${city.id}`}>
                <button
                  type="button"
                  aria-current={isSelected ? 'true' : undefined}
                  onClick={() => onSelectCityFromList(city)}
                  className={`w-full px-2 py-3 text-left transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-lv-ink ${
                    isSelected ? 'bg-lv-brand-soft' : 'hover:bg-lv-canvas'
                  }`}
                >
                  <span className="grid grid-cols-[48px_minmax(0,1fr)] items-start gap-3">
                    <span className="block size-12 overflow-hidden rounded-[8px] bg-lv-canvas">
                      {city.image ? (
                        <img src={city.image} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center text-[11px] font-semibold text-lv-mute">
                          {city.region}
                        </span>
                      )}
                    </span>
                    <span className="min-w-0">
                      <span className="flex min-w-0 items-center justify-between gap-2">
                        <span className="truncate text-[15px] font-bold leading-5 text-lv-ink">
                          {city.nameKo}
                        </span>
                        {festivalCount > 0 ? (
                          <span className="shrink-0 text-[12px] font-semibold text-lv-brand-ink">
                            행사 {festivalCount}
                          </span>
                        ) : null}
                      </span>
                      <span className="mt-0.5 block truncate text-[13px] font-medium leading-5 text-lv-sub">
                        {city.countryLabel} · {city.region}
                        {city.nameLocal ? ` · ${city.nameLocal}` : ''}
                      </span>
                      <span className="mt-0.5 flex flex-wrap gap-2">
                        {visibleThemes.slice(0, 2).map((theme) => (
                          <span
                            key={`${city.id}-list-${theme}`}
                            className="text-[12px] font-medium text-lv-mute"
                          >
                            {theme}
                          </span>
                        ))}
                      </span>
                    </span>
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
      ) : (
        <div className="mt-5 px-1 py-5">
          <p className="break-keep text-[14px] font-bold leading-6 text-lv-ink">
            표시할 결과가 없습니다.
          </p>
          <p className="mt-2 break-keep text-[13px] font-medium leading-5 text-lv-sub">
            검색어를 줄이거나 테마 필터를 초기화해 주세요.
          </p>
        </div>
      )}

      {filteredSmallCities.length > CITY_RESULTS_PER_PAGE ? (
        <nav
          aria-label="소도시 결과 페이지"
          className="flex min-h-12 shrink-0 items-center justify-center gap-4 border-t border-lv-line px-4 pt-3 text-center"
        >
          <button
            type="button"
            aria-label="이전 페이지"
            onClick={() => setPage(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
            className="inline-flex size-8 items-center justify-center rounded-full text-lv-ink transition hover:bg-lv-canvas disabled:cursor-not-allowed disabled:opacity-30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lv-ink"
          >
            <ChevronLeft aria-hidden="true" size={18} strokeWidth={2.5} />
          </button>
          <span className="min-w-16 text-center text-[13px] font-medium text-lv-sub" aria-live="polite">
            {currentPage} / {totalPages}
          </span>
          <button
            type="button"
            aria-label="다음 페이지"
            onClick={() => setPage(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage === totalPages}
            className="inline-flex size-8 items-center justify-center rounded-full text-lv-ink transition hover:bg-lv-canvas disabled:cursor-not-allowed disabled:opacity-30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lv-ink"
          >
            <ChevronRight aria-hidden="true" size={18} strokeWidth={2.5} />
          </button>
        </nav>
      ) : null}
    </div>
  )
}

// EOF: CityMapListPanel.tsx
