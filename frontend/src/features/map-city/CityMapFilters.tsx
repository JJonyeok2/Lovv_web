/**
 * @file CityMapFilters.tsx
 * @description Search text box, country selector tab, and theme chips filters for the city discovery map.
 * @lastModified 2026-06-23
 */

import {
  smallCityCountryOptions,
  type SmallCityCountry,
  type SmallCityTheme,
  type SmallCity,
} from './smallCities'
import { mapFilterThemes } from './mapCityFilters'
import type { SmallCityCatalogState } from './smallCityDataSource'

type CityMapFiltersProps = {
  cityMapCountry: SmallCityCountry
  cityMapQuery: string
  selectedSmallCityThemes: SmallCityTheme[]
  smallCityCatalogState: SmallCityCatalogState
  filteredSmallCities: SmallCity[]
  activeCountryTotalCount: number
  onSelectCountry: (country: SmallCityCountry) => void
  onQueryChange: (query: string) => void
  onClearFilters: () => void
  onToggleThemeFilter: (theme: SmallCityTheme) => void
  onSetPanelMode: (mode: 'list' | 'detail') => void
}

export function CityMapFilters({
  cityMapCountry,
  cityMapQuery,
  selectedSmallCityThemes,
  smallCityCatalogState,
  filteredSmallCities,
  activeCountryTotalCount,
  onSelectCountry,
  onQueryChange,
  onClearFilters,
  onToggleThemeFilter,
  onSetPanelMode,
}: CityMapFiltersProps) {
  const canUseSmallCityCatalog = smallCityCatalogState.status === 'success'
  const selectedCountryOption =
    smallCityCountryOptions.find((option) => option.country === cityMapCountry) ??
    smallCityCountryOptions[0]
  const visibleCountryOptions = smallCityCountryOptions.filter((option) => option.country === 'KR')
  const hasActiveFilters = cityMapQuery.trim().length > 0 || selectedSmallCityThemes.length > 0

  return (
    <div className="border-b border-lv-line pb-5">
      <div className="flex items-end justify-between gap-6 max-lg:flex-col max-lg:items-start">
        <div className="min-w-0">
          <h2
            id="city-map-discovery-title"
            className="break-keep text-[26px] font-black leading-9 tracking-[-0.02em] text-lv-ink max-sm:text-[22px] max-sm:leading-8"
          >
            가고 싶은 곳 찾아보기
          </h2>
          <p className="mt-1 break-keep text-[14px] font-medium leading-6 text-lv-sub">
            검색어와 테마로 후보를 좁히고, 지도에서 도시를 누르면 오른쪽에 정보가 열립니다.
          </p>
        </div>

        <div role="group" aria-label="국가 선택" className="flex shrink-0 gap-1">
          {visibleCountryOptions.map((option) => {
            const isSelected = option.country === cityMapCountry

            return (
              <button
                key={option.country}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelectCountry(option.country)}
                className={`min-h-9 rounded-full border px-4 text-[13px] font-bold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lv-ink ${
                  isSelected
                    ? 'cursor-default border-lv-ink bg-lv-ink text-white'
                    : 'border-lv-line bg-white text-lv-sub hover:border-lv-ink hover:text-lv-ink'
                }`}
              >
                {option.label}
              </button>
            )
          })}
        </div>
      </div>

      <div className="mt-5 flex items-center gap-2 max-md:flex-col max-md:items-stretch">
        <label className="min-w-0 flex-1">
          <span className="sr-only">소도시 검색어</span>
          <input
            value={cityMapQuery}
            onChange={(event) => {
              onQueryChange(event.target.value)
              onSetPanelMode('list')
            }}
            disabled={!canUseSmallCityCatalog}
            placeholder="도시, 지역, 테마 검색"
            className="min-h-11 w-full rounded-[10px] border border-lv-line bg-white px-4 text-[14px] font-medium text-lv-ink outline-none transition placeholder:text-lv-mute disabled:cursor-not-allowed disabled:opacity-60 focus:border-lv-ink"
          />
        </label>
        <button
          type="button"
          onClick={onClearFilters}
          disabled={!hasActiveFilters || !canUseSmallCityCatalog}
          className="min-h-11 rounded-[10px] px-4 text-[13px] font-bold text-lv-sub transition hover:text-lv-ink disabled:cursor-default disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-lv-ink"
        >
          필터 초기화
        </button>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="소도시 테마 필터">
          {mapFilterThemes.map((theme) => {
            const isSelected = selectedSmallCityThemes.includes(theme)

            return (
              <button
                key={theme}
                type="button"
                aria-pressed={isSelected}
                disabled={!canUseSmallCityCatalog}
                onClick={() => onToggleThemeFilter(theme)}
                className={`min-h-8 rounded-full border px-3 text-[13px] font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lv-ink disabled:cursor-not-allowed disabled:opacity-50 ${
                  isSelected
                    ? 'border-lv-brand bg-lv-brand-soft text-lv-brand-ink'
                    : 'border-lv-line bg-white text-lv-sub hover:border-lv-ink hover:text-lv-ink'
                }`}
              >
                {theme}
              </button>
            )
          })}
        </div>
        <p className="shrink-0 text-[13px] font-medium text-lv-mute">
          {selectedCountryOption.label} {filteredSmallCities.length}곳 / 전체 {activeCountryTotalCount}곳
        </p>
      </div>
    </div>
  )
}
