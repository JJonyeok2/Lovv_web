/**
 * @file CityMapDiscoverySection.tsx
 * @description Main entry panel coordinating filters, list, details view, and the interactive Google Map.
 * @author JJonyeok2
 * @lastModified 2026-07-15
 */

import type { RefObject } from 'react'
import type { PreferenceProfile } from '../../shared/types/app'
import { SmallCityGoogleMap } from './SmallCityGoogleMap'
import {
  smallCityCountryOptions,
  type SmallCity,
  type SmallCityCountry,
  type SmallCityMapMarker,
  type SmallCityTheme,
} from './smallCities'
import type { SmallCityCatalogState, SmallCityDetailState } from './smallCityDataSource'
import { CityMapFilters } from './CityMapFilters'
import { CityMapListPanel } from './CityMapListPanel'
import { CityMapDetailPanel } from './CityMapDetailPanel'

type CityMapDiscoverySectionProps = {
  cityMapDetailPanelRef: RefObject<HTMLDivElement | null>
  cityMapCountry: SmallCityCountry
  cityMapQuery: string
  selectedSmallCityThemes: SmallCityTheme[]
  selectedPreferenceProfile: PreferenceProfile
  smallCityCatalogState: SmallCityCatalogState
  activeCountrySmallCities: SmallCity[]
  filteredSmallCities: SmallCity[]
  visibleSmallCityMapMarkers: SmallCityMapMarker[]
  selectedSmallCity: SmallCity | null
  selectedSmallCityDetailState: SmallCityDetailState
  cityMapPanelMode: 'list' | 'detail'
  onSelectCountry: (country: SmallCityCountry) => void
  onQueryChange: (query: string) => void
  onClearFilters: () => void
  onToggleThemeFilter: (theme: SmallCityTheme) => void
  onSelectCityFromList: (city: SmallCity) => void
  onSelectMapMarker: (marker: SmallCityMapMarker) => void
  onSetPanelMode: (mode: 'list' | 'detail') => void
  onOpenPlanner: (city: SmallCity) => void
}

export function CityMapDiscoverySection({
  cityMapDetailPanelRef,
  cityMapCountry,
  cityMapQuery,
  selectedSmallCityThemes,
  selectedPreferenceProfile,
  smallCityCatalogState,
  activeCountrySmallCities,
  filteredSmallCities,
  visibleSmallCityMapMarkers,
  selectedSmallCity,
  selectedSmallCityDetailState,
  cityMapPanelMode,
  onSelectCountry,
  onQueryChange,
  onClearFilters,
  onToggleThemeFilter,
  onSelectCityFromList,
  onSelectMapMarker,
  onSetPanelMode,
  onOpenPlanner,
}: CityMapDiscoverySectionProps) {
  const hasSmallCityCatalogError = smallCityCatalogState.status === 'error'
  const isSmallCityCatalogLoading = smallCityCatalogState.status === 'loading'
  const selectedCountryOption =
    smallCityCountryOptions.find((option) => option.country === cityMapCountry) ??
    smallCityCountryOptions[0]
  const activeCountryTotalCount = activeCountrySmallCities.length

  const cityCatalogStatusMessage = isSmallCityCatalogLoading
    ? {
        title: '소도시 데이터를 불러오는 중입니다.',
        body: '국가별 후보를 정리한 뒤 지도에 표시합니다.',
      }
    : hasSmallCityCatalogError
      ? {
          title: '소도시 데이터를 불러오지 못했습니다.',
          body: smallCityCatalogState.errorMessage,
        }
      : smallCityCatalogState.status === 'empty'
        ? {
            title: '표시할 소도시 데이터가 없습니다.',
            body: '데이터 소스가 준비되면 다시 확인할 수 있습니다.',
          }
        : null

  const isCityMapListPanel = cityMapPanelMode === 'list' || !selectedSmallCity

  return (
    <section
      id="city-map-discovery"
      data-testid="city-map-discovery-section"
      aria-labelledby="city-map-discovery-title"
      className="lovv-page-map lovv-map-page mx-auto max-w-[1500px] px-16 pb-16 pt-8 max-lg:px-8 max-sm:px-5"
    >
      <div className="lovv-map-shell overflow-hidden rounded-[16px] border border-lv-line">
        <div
          data-testid="city-map-layout-shell"
          className="grid grid-cols-[minmax(0,1.7fr)_minmax(380px,0.82fr)] gap-0 xl:h-[min(900px,calc(100vh-112px))] xl:min-h-[760px] xl:overflow-hidden max-xl:grid-cols-1"
        >
          <div className="flex min-h-0 min-w-0 flex-col overflow-hidden bg-white p-7 max-xl:overflow-visible max-sm:p-4">
            <CityMapFilters
              cityMapCountry={cityMapCountry}
              cityMapQuery={cityMapQuery}
              selectedSmallCityThemes={selectedSmallCityThemes}
              smallCityCatalogState={smallCityCatalogState}
              filteredSmallCities={filteredSmallCities}
              activeCountryTotalCount={activeCountryTotalCount}
              onSelectCountry={onSelectCountry}
              onQueryChange={onQueryChange}
              onClearFilters={onClearFilters}
              onToggleThemeFilter={onToggleThemeFilter}
              onSetPanelMode={onSetPanelMode}
            />

            <div className="mt-5 flex min-h-0 flex-1 flex-col">
              <div className="flex min-h-0 min-w-0 flex-1 flex-col">
                <div
                  data-testid="city-map-marker-layer"
                  className="lovv-city-map-surface relative min-h-[560px] flex-1 overflow-hidden rounded-[12px] xl:min-h-0 max-xl:h-[620px] max-sm:h-[440px] max-sm:min-h-[440px]"
                  role="region"
                  aria-label={`${selectedCountryOption.label} 소도시 지도. 현재 조건에 맞는 도시명 마커 ${visibleSmallCityMapMarkers.length}개.`}
                >
                  <SmallCityGoogleMap
                    markers={visibleSmallCityMapMarkers}
                    country={cityMapCountry}
                    countryLabel={selectedCountryOption.label}
                    selectedMarkerCityId={selectedSmallCity?.id ?? null}
                    onSelectMarker={onSelectMapMarker}
                  />
                  {cityCatalogStatusMessage ? (
                    <div className="absolute inset-0 z-10 grid place-items-center px-6 text-center">
                      <div className="rounded-[12px] border border-lv-line bg-white px-5 py-4">
                        <p className="break-keep text-sm font-bold text-lv-ink">
                          {cityCatalogStatusMessage.title}
                        </p>
                        <p className="mt-2 break-keep text-[13px] font-medium leading-5 text-lv-sub">
                          {cityCatalogStatusMessage.body}
                        </p>
                      </div>
                    </div>
                  ) : filteredSmallCities.length === 0 ? (
                    <div className="absolute inset-0 z-10 grid place-items-center px-6 text-center">
                      <div className="rounded-[12px] border border-lv-line bg-white px-5 py-4">
                        <p className="break-keep text-sm font-bold text-lv-ink">
                          조건에 맞는 소도시가 없습니다.
                        </p>
                        <p className="mt-2 break-keep text-[13px] font-medium leading-5 text-lv-sub">
                          검색어를 줄이거나 테마 필터를 초기화해 주세요.
                        </p>
                      </div>
                    </div>
                  ) : null}
                </div>
                <p className="mt-3 text-[12px] font-medium text-lv-mute">
                  {selectedCountryOption.description} 지금 조건으로 {visibleSmallCityMapMarkers.length}곳이 보입니다.
                </p>
              </div>
            </div>
          </div>

          <aside
            data-testid="city-map-detail-panel"
            aria-label={isCityMapListPanel ? '소도시 목록 패널' : selectedSmallCity ? undefined : '선택 소도시 상세 정보'}
            aria-labelledby={
              isCityMapListPanel
                ? 'city-map-results-title'
                : selectedSmallCity
                  ? 'city-map-selected-title'
                  : undefined
            }
            aria-live="polite"
            className="min-h-0 min-w-0 overflow-hidden border-l border-lv-line bg-white max-xl:overflow-visible max-xl:border-l-0 max-xl:border-t"
          >
            <div
              ref={cityMapDetailPanelRef}
              data-testid="city-map-detail-sticky-content"
              className={`lovv-map-side-panel h-full min-h-0 p-7 max-sm:p-5 max-xl:overflow-visible ${
                isCityMapListPanel ? 'overflow-hidden' : 'overflow-y-auto'
              }`}
            >
              {isCityMapListPanel ? (
                <CityMapListPanel
                  key={`${cityMapCountry}:${cityMapQuery}:${selectedSmallCityThemes.join(',')}`}
                  filteredSmallCities={filteredSmallCities}
                  activeCountryTotalCount={activeCountryTotalCount}
                  selectedSmallCity={selectedSmallCity}
                  onSelectCityFromList={onSelectCityFromList}
                />
              ) : selectedSmallCity ? (
                <CityMapDetailPanel
                  selectedSmallCity={selectedSmallCity}
                  selectedSmallCityDetailState={selectedSmallCityDetailState}
                  selectedPreferenceProfile={selectedPreferenceProfile}
                  onSetPanelMode={onSetPanelMode}
                  onOpenPlanner={onOpenPlanner}
                />
              ) : (
                <div className="flex min-h-[320px] flex-col justify-center">
                  <p className="break-keep text-lg font-bold leading-7 text-lv-ink">
                    선택할 수 있는 소도시가 없습니다.
                  </p>
                  <p className="mt-2 break-keep text-sm font-medium leading-6 text-lv-sub">
                    필터를 초기화하면 다시 상세 정보를 볼 수 있습니다.
                  </p>
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>
    </section>
  )
}

// EOF: CityMapDiscoverySection.tsx
