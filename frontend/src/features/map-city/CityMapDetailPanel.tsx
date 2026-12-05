/**
 * @file CityMapDetailPanel.tsx
 * @description Detail panel displaying selected small city summary, weather, places, and planning triggers.
 * @lastModified 2026-06-23
 */

import { useState } from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'
import { getThemeLabels } from '../onboarding/preferenceModel'
import { getVisibleMapThemes } from './mapCityFilters'
import {
  type SmallCity,
  type SmallCityFestival,
} from './smallCities'
import type { PreferenceProfile } from '../../shared/types/app'
import type { SmallCityDetailState } from './smallCityDataSource'

type CityMapDetailPanelProps = {
  selectedSmallCity: SmallCity
  selectedSmallCityDetailState: SmallCityDetailState
  selectedPreferenceProfile: PreferenceProfile
  onSetPanelMode: (mode: 'list' | 'detail') => void
  onOpenPlanner: (city: SmallCity) => void
}

const formatCompactFestivalDate = (value?: string) => {
  if (!value) {
    return null
  }

  const dateMatch = value.match(/^(\d{4})(\d{2})(\d{2})$/)

  if (!dateMatch) {
    return value
  }

  const [, year, month, day] = dateMatch

  return `${year}.${month}.${day}`
}

const formatFestivalPeriod = (festival: SmallCityFestival) => {
  const startDate = formatCompactFestivalDate(festival.startDate)
  const endDate = formatCompactFestivalDate(festival.endDate)

  if (startDate && endDate) {
    return startDate === endDate ? startDate : `${startDate} - ${endDate}`
  }

  return startDate ?? endDate
}

export function CityMapDetailPanel({
  selectedSmallCity,
  selectedSmallCityDetailState,
  selectedPreferenceProfile,
  onSetPanelMode,
  onOpenPlanner,
}: CityMapDetailPanelProps) {
  const [expandedPlaceGroups, setExpandedPlaceGroups] = useState<Set<string>>(() => new Set())
  const selectedSmallCityDetail =
    selectedSmallCityDetailState.status === 'success' ? selectedSmallCityDetailState.detail : null

  const selectedThemeKeywords = getThemeLabels(selectedPreferenceProfile.selectedThemeIds).flatMap((label) =>
    label.split('·'),
  )
  const selectedSmallCityVisibleThemes = getVisibleMapThemes(selectedSmallCity.themes)
  const selectedCityMatchedThemes =
    selectedSmallCityVisibleThemes.filter((theme) => selectedThemeKeywords.includes(theme)) ?? []
  const selectedCityFallbackThemeText =
    selectedSmallCityVisibleThemes.length > 0
      ? `${selectedSmallCityVisibleThemes.slice(0, 2).join('·')} 테마`
      : '선택한 도시의 장소 단서'

  const renderSelectedCityPlacePanel = (testId: string) => {
    const detailStatusMessage =
      selectedSmallCityDetailState.status === 'loading'
        ? {
            title: '장소 정보를 불러오는 중입니다.',
            body: '선택한 city_id 기준으로 상세 후보를 정리합니다.',
          }
        : selectedSmallCityDetailState.status === 'error'
          ? {
              title: '장소 정보를 불러오지 못했습니다.',
              body: selectedSmallCityDetailState.errorMessage,
            }
          : selectedSmallCityDetailState.status === 'empty'
            ? {
                title: '장소 정보가 없습니다.',
                body: '선택한 소도시의 상세 후보가 준비되면 이 영역에 표시됩니다.',
              }
            : null

    if (detailStatusMessage || !selectedSmallCityDetail) {
      return (
        <div data-testid={testId} className="mt-6">
          <p className="text-[13px] font-semibold text-lv-mute">
            장소 정보
          </p>
          <p className="mt-3 break-keep text-[14px] font-semibold leading-6 text-lv-ink">
            {detailStatusMessage?.title ?? '장소 정보가 없습니다.'}
          </p>
          <p className="mt-2 break-keep text-[13px] font-medium leading-5 text-lv-sub">
            {detailStatusMessage?.body ?? '선택한 소도시의 상세 후보가 준비되면 이 영역에 표시됩니다.'}
          </p>
        </div>
      )
    }

    const selectedCityFestivals = selectedSmallCityDetail.festivals

    return (
      <div data-testid={testId} className="mt-6">
        <p className="text-[13px] font-semibold text-lv-mute">
          장소 정보
        </p>
        <div className="mt-3 grid gap-3">
          {(['관광지'] as const).map((category) => {
            const places = selectedSmallCityDetail.placesByCategory[category].filter(
              (place) => place.categoryName !== '축제',
            )
            const placeGroupKey = `${selectedSmallCityDetail.city.id}-${testId}-${category}`
            const isExpanded = expandedPlaceGroups.has(placeGroupKey)
            const visiblePlaces = isExpanded ? places : places.slice(0, 5)

            return (
              <section
                key={`${selectedSmallCityDetail.city.id}-${testId}-${category}`}
                aria-label={`${category} 장소 후보`}
                className="rounded-[10px] border border-lv-line p-3"
              >
                <div className="flex items-center justify-between gap-3">
                  <h4 className="break-keep text-[14px] font-bold leading-5 text-lv-ink">
                    {category}
                  </h4>
                  <span className="rounded-full bg-lv-canvas px-2 py-0.5 text-[12px] font-semibold text-lv-sub">
                    {places.length}
                  </span>
                </div>
                {places.length > 0 ? (
                  <ul className="mt-2 grid gap-2">
                    {visiblePlaces.map((place) => (
                      <li key={`${testId}-${place.id}`} className="break-keep text-[13px] leading-5 text-lv-ink">
                        <p className="font-bold">{place.name}</p>
                        {place.addressName ? (
                          <p className="mt-1 font-medium text-lv-mute">{place.addressName}</p>
                        ) : null}
                        <div className="mt-2 flex flex-wrap gap-2">
                          {place.phone ? (
                            <span className="rounded-full bg-lv-canvas px-2 py-0.5 text-[12px] font-semibold text-lv-sub">
                              {place.phone}
                            </span>
                          ) : null}
                          {place.placeUrl ? (
                            <a
                              href={place.placeUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="rounded-full border border-lv-line px-2 py-0.5 text-[12px] font-semibold text-lv-brand-ink transition hover:border-lv-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lv-ink"
                            >
                              Kakao 장소 보기
                            </a>
                          ) : null}
                        </div>
                      </li>
                    ))}
                    {places.length > 5 ? (
                      <li className="mt-1">
                        <button
                          type="button"
                          aria-expanded={isExpanded}
                          onClick={() => {
                            setExpandedPlaceGroups((currentGroups) => {
                              const nextGroups = new Set(currentGroups)

                              if (nextGroups.has(placeGroupKey)) {
                                nextGroups.delete(placeGroupKey)
                              } else {
                                nextGroups.add(placeGroupKey)
                              }

                              return nextGroups
                            })
                          }}
                          className="inline-flex min-h-9 w-full items-center justify-center gap-1 rounded-[8px] border border-lv-line bg-white px-3 text-[12px] font-semibold text-lv-sub transition hover:border-lv-ink hover:text-lv-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lv-ink"
                        >
                          {isExpanded ? (
                            <>
                              접기 <ChevronUp aria-hidden="true" size={14} />
                            </>
                          ) : (
                            <>
                              {places.length - 5}곳 더 보기 <ChevronDown aria-hidden="true" size={14} />
                            </>
                          )}
                        </button>
                      </li>
                    ) : null}
                  </ul>
                ) : (
                  <p className="mt-2 break-keep text-[13px] font-medium leading-5 text-lv-sub">
                    준비된 후보가 없습니다.
                  </p>
                )}
              </section>
            )
          })}
        </div>
        {selectedCityFestivals.length > 0 ? (
          <section
            aria-label="축제 정보"
            className="mt-3 rounded-[10px] border border-lv-line p-3"
          >
            <div className="flex items-center justify-between gap-3">
              <h4 className="break-keep text-[14px] font-bold leading-5 text-lv-ink">
                축제 정보
              </h4>
              <span className="rounded-full bg-lv-canvas px-2 py-0.5 text-[12px] font-semibold text-lv-sub">
                {selectedCityFestivals.length}
              </span>
            </div>
            <ul className="mt-2 grid gap-2">
              {selectedCityFestivals.map((festival) => {
                const festivalPeriod = formatFestivalPeriod(festival)

                return (
                  <li
                    key={`${testId}-${festival.id}`}
                    className="break-keep text-[13px] leading-5 text-lv-ink"
                  >
                    <p className="font-bold">{festival.name}</p>
                    {festivalPeriod ? (
                      <p className="mt-1 font-medium text-lv-mute">{festivalPeriod}</p>
                    ) : null}
                  </li>
                )
              })}
            </ul>
          </section>
        ) : null}
      </div>
    )
  }

  return (
    <>
      <button
        type="button"
        onClick={() => onSetPanelMode('list')}
        aria-label="← 목록으로"
        className="text-[13px] font-semibold text-lv-sub transition hover:text-lv-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lv-ink"
      >
        ← 목록
      </button>

      <div className="mt-5">
        <p className="text-[13px] font-medium text-lv-mute">
          {selectedSmallCity.countryLabel} · {selectedSmallCity.region}
          {selectedSmallCity.nameLocal ? ` · ${selectedSmallCity.nameLocal}` : ''}
        </p>
        <h3
          id="city-map-selected-title"
          className="mt-1 break-keep text-[32px] font-black leading-10 tracking-[-0.02em] text-lv-ink max-sm:text-2xl max-sm:leading-8"
        >
          {selectedSmallCity.nameKo}
        </h3>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {selectedSmallCityVisibleThemes.map((theme) => (
            <span
              key={`${selectedSmallCity.id}-${theme}`}
              className="rounded-full bg-lv-brand-soft px-2.5 py-0.5 text-[12px] font-semibold text-lv-brand-ink"
            >
              {theme}
            </span>
          ))}
        </div>
        <p className="mt-4 break-keep text-[15px] font-medium leading-7 text-lv-ink">
          {selectedSmallCity.summary}
        </p>
        <p className="mt-2 break-keep text-[14px] leading-6 text-lv-sub">
          {selectedSmallCity.detail}
        </p>
      </div>

      <button
        type="button"
        onClick={() => onOpenPlanner(selectedSmallCity)}
        aria-label="이 소도시로 AI 일정 짜기"
        className="mt-5 inline-flex min-h-11 w-full items-center justify-center rounded-[10px] bg-lv-brand px-4 text-[14px] font-bold text-white transition hover:bg-lv-brand-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lv-ink"
      >
        {selectedSmallCity.nameKo}로 AI 일정 짜기
      </button>

      <dl className="mt-6 divide-y divide-lv-line border-y border-lv-line">
        <div className="grid grid-cols-[72px_minmax(0,1fr)] gap-3 py-3">
          <dt className="text-[13px] font-semibold text-lv-mute">추천 근거</dt>
          <dd className="break-keep text-[14px] font-medium leading-6 text-lv-ink">
            {selectedCityMatchedThemes.length > 0
              ? `선택 취향의 ${selectedCityMatchedThemes.join('·')} 테마와 겹쳐 먼저 볼 만합니다.`
              : `${selectedCityFallbackThemeText}가 뚜렷해서 새로운 후보로 비교하기 좋습니다.`}
          </dd>
        </div>
        <div className="grid grid-cols-[72px_minmax(0,1fr)] gap-3 py-3">
          <dt className="text-[13px] font-semibold text-lv-mute">첫 동선</dt>
          <dd className="break-keep text-[14px] font-medium leading-6 text-lv-ink">
            {selectedSmallCity.routeSeed.slice(0, 3).join(' · ')}
          </dd>
        </div>
      </dl>

      {renderSelectedCityPlacePanel('city-map-detail-place-panel')}

      <div className="mt-6">
        <p className="text-[13px] font-semibold text-lv-mute">하이라이트</p>
        <ul className="mt-2 grid gap-1.5">
          {selectedSmallCity.highlights.slice(0, 4).map((highlight) => (
            <li
              key={`${selectedSmallCity.id}-${highlight}`}
              className="break-keep text-[14px] leading-6 text-lv-ink"
            >
              {highlight}
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}
