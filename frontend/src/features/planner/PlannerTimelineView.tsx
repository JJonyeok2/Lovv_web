/**
 * @file PlannerTimelineView.tsx
 * @description Summary timeline view displaying the day-by-day generated plans stops, saving controls, and details navigation.
 * @author JJonyeok2
 * @lastModified 2026-07-15
 */

import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { PlannerCityContext } from '../map-city/smallCities'
import type { PlanDraft, PreferenceProfile, ThemeId } from '../../shared/types/app'

type PlannerTimelineViewProps = {
  planResultPanelRef: React.RefObject<HTMLElement | null>
  isPlannerLoading: boolean
  hasGuidedPlannerChoices: boolean
  isPlannerReady: boolean
  shouldAskFestivalTheme: boolean
  shouldShowTravelMonthPrompt: boolean
  planDestinationName?: string
  plannerCityContext: PlannerCityContext | null
  plannerPreferenceLabel: string
  planDraft: PlanDraft
  plannerPreferenceProfile: PreferenceProfile
  currentPlanTitle: string
  openPlanDetailView: () => void
  isCurrentPlanLiked: boolean
  toggleGeneratedPlanLike: () => void
  saveGeneratedPlan: () => void
  isCurrentPlanSaved: boolean
  isPlanSaving?: boolean
  openMyPage: () => void
  savedPlanNotice: string | null
  resetPlannerFlow: () => void
  shouldShowFestivalPrompt: boolean
  shouldShowDurationPrompt: boolean
  activeThemeIds?: ThemeId[]
  onAddThemePreference?: (themeId: ThemeId) => void
  onRemoveThemePreferences?: (themeIdsToRemove: ThemeId[]) => void
}

export function PlannerTimelineView({
  planResultPanelRef,
  isPlannerLoading,
  hasGuidedPlannerChoices,
  isPlannerReady,
  shouldAskFestivalTheme,
  shouldShowTravelMonthPrompt,
  planDestinationName,
  plannerCityContext,
  plannerPreferenceLabel,
  planDraft,
  plannerPreferenceProfile,
  currentPlanTitle,
  openPlanDetailView,
  isCurrentPlanLiked,
  toggleGeneratedPlanLike,
  saveGeneratedPlan,
  isCurrentPlanSaved,
  isPlanSaving = false,
  openMyPage,
  savedPlanNotice,
  resetPlannerFlow,
  shouldShowFestivalPrompt,
  shouldShowDurationPrompt,
  activeThemeIds = [],
  onAddThemePreference,
  onRemoveThemePreferences,
}: PlannerTimelineViewProps) {

  const { t } = useTranslation()
  const [feedbackNotice, setFeedbackNotice] = useState<string | null>(null)

  const feedbackChips = [
    { id: 'healing_rest', label: t('feedback.chip_healing') },
    { id: 'nature_trekking', label: t('feedback.chip_nature') },
    { id: 'history_tradition', label: t('feedback.chip_tradition') },
    { id: 'food_local', label: t('feedback.chip_food') },
  ]

  const handleChipClick = (themeId: ThemeId) => {
    if (onAddThemePreference) {
      onAddThemePreference(themeId)
      setFeedbackNotice(t('feedback.notice_positive'))
      setTimeout(() => setFeedbackNotice(null), 3000)
    }
  }

  const handleNegativeClick = () => {
    if (onRemoveThemePreferences && activeThemeIds) {
      onRemoveThemePreferences(activeThemeIds)
      setFeedbackNotice(t('feedback.notice_negative'))
      setTimeout(() => setFeedbackNotice(null), 3000)
    }
  }

  const renderSkeletonItineraryPanel = () => (
    <section
      aria-label="AI 일정 생성 중"
      aria-busy="true"
      className="lovv-itinerary-panel flex h-full min-h-[680px] flex-col overflow-hidden rounded-[16px] border border-lv-line xl:min-h-0"
    >
      <div className="shrink-0 border-b border-lv-line bg-white px-6 py-6">
        <div className="grid grid-cols-[1fr_auto] items-start gap-5 max-md:grid-cols-1">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-lv-ink">AI가 맞춤 일정을 짜는 중…</p>
            <h3 className="mt-2 break-keep text-2xl font-bold leading-8 text-lv-ink max-sm:text-xl max-sm:leading-7">
              {planDestinationName ?? plannerCityContext?.cityName ?? (
                <span
                  className="inline-block h-7 w-40 rounded-md bg-lv-line align-middle"
                  style={{ animation: 'lovv-pulse 1.6s ease-in-out infinite' }}
                  aria-label="추천 도시를 찾는 중"
                />
              )}
            </h3>
            <p className="mt-2 break-keep text-sm leading-6 text-lv-ink max-sm:text-[13px]">
              고른 조건을 바탕으로 핵심 흐름을 정리하고 있어요.
            </p>
          </div>
          <span className="inline-flex h-8 items-center text-[13px] font-semibold text-lv-mute">
            {Math.max(1, planDraft.dayCount)}일 구성
          </span>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 max-md:grid-cols-1">
          {[
            plannerCityContext ? `${plannerCityContext.cityName} 중심` : `${plannerPreferenceLabel} 중심`,
            `${plannerPreferenceProfile.selectedThemeIds.length}개 테마 반영`,
          ].map((item, index) => (
            <span
              key={item}
              className="inline-flex min-h-11 min-w-0 items-center rounded-[14px] border border-lv-line bg-white px-4 py-2 break-keep text-sm font-bold leading-5 text-lv-ink max-sm:text-[13px]"
              style={{ animation: 'lovv-chip-in 0.34s ease-out both', animationDelay: `${index * 160}ms` }}
            >
              {item}
            </span>
          ))}
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-6 py-6">
        <h4 className="sr-only break-keep max-sm:text-lg max-sm:leading-6">{currentPlanTitle}</h4>

        <div className="mt-4 rounded-[12px] border border-lv-line p-4">
          <p className="text-[12px] font-bold text-lv-brand-ink">핵심 추천 기준</p>
          <div className="mt-2 h-4 w-full rounded-md bg-lv-line" style={{ animation: 'lovv-pulse 1.6s ease-in-out infinite', animationDelay: '80ms' }} />
          <div className="mt-1 h-4 w-3/4 rounded-md bg-lv-line" style={{ animation: 'lovv-pulse 1.6s ease-in-out infinite', animationDelay: '160ms' }} />
        </div>

        <section className="mt-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[12px] font-bold text-lv-brand-ink">요약</p>
              <h5 className="mt-2 break-keep text-lg font-bold leading-7 text-lv-ink">일차별 핵심 흐름</h5>
            </div>
            <span className="rounded-full border border-lv-line bg-white px-4 py-2 text-[12px] font-bold text-lv-ink">
              {Math.max(1, planDraft.dayCount)}일 요약
            </span>
          </div>

          <ol className="mt-4 grid gap-3" aria-label="일정 로딩 중">
            {Array.from({ length: Math.max(1, planDraft.dayCount) }, (_, i) => i + 1).map((day) => (
              <li
                key={day}
                className="grid grid-cols-[42px_minmax(0,1fr)_auto] items-start gap-3 rounded-[16px] border border-lv-line bg-white px-4 py-3 max-sm:grid-cols-[38px_minmax(0,1fr)]"
              >
                <span className="flex size-9 items-center justify-center rounded-full border border-lv-line bg-white text-sm font-bold text-lv-ink">
                  {day}
                </span>
                <div className="min-w-0">
                  <div className="h-4 w-32 rounded-md bg-lv-line" style={{ animation: 'lovv-pulse 1.6s ease-in-out infinite', animationDelay: `${day * 100 + 50}ms` }} />
                  <div className="mt-2 h-3 w-48 rounded-md bg-lv-line" style={{ animation: 'lovv-pulse 1.6s ease-in-out infinite', animationDelay: `${day * 100 + 100}ms` }} />
                </div>
                <span
                  className="h-6 w-14 rounded-full bg-lv-line max-sm:col-start-2 max-sm:w-fit"
                  style={{ animation: 'lovv-pulse 1.6s ease-in-out infinite', animationDelay: `${day * 100 + 150}ms` }}
                />
              </li>
            ))}
          </ol>
        </section>
      </div>
    </section>
  )

  if (isPlannerLoading && hasGuidedPlannerChoices) {
    return renderSkeletonItineraryPanel()
  }

  if (!isPlannerReady) {
    return (
      <section
        aria-label="AI 일정 결과"
        className="lovv-itinerary-panel flex h-full min-h-[680px] flex-col justify-between overflow-hidden rounded-[16px] border border-lv-line p-6 xl:min-h-0"
      >
        <div>
          <p className="text-sm font-semibold text-lv-ink">맞춤 일정 결과</p>
          <h3 className="mt-2 break-keep text-2xl font-bold leading-8 text-lv-ink max-sm:text-xl max-sm:leading-7">
            아직 일정이 생성되지 않았어요
          </h3>
          <p className="mt-3 break-keep text-sm leading-6 text-lv-ink max-sm:text-[13px]">
            아래 조건을 고르면 일정이 표시됩니다.
          </p>
          <p className="sr-only">
            {shouldAskFestivalTheme
              ? '여행 기간, 여행 월, 축제 포함 여부를 고른 뒤 이번 여행 조건을 입력하면 일정 초안이 여기에 표시됩니다.'
              : shouldShowTravelMonthPrompt
                ? '여행 예정 월을 고르면 해당 소도시의 축제 기간과 맞는지 확인해 일정 초안을 표시합니다.'
                : '여행 기간을 고른 뒤 해당 소도시의 동선 단서를 기준으로 일정 초안이 여기에 표시됩니다.'}
          </p>
        </div>
        <div className="mt-8 rounded-[12px] border border-lv-line bg-lv-canvas p-5">
          <p className="text-[12px] font-bold text-lv-ink">다음 입력</p>
          <p className="mt-2 break-keep text-sm leading-6 text-lv-ink max-sm:text-[13px]">
            {shouldShowFestivalPrompt
              ? '축제 테마를 포함할지 먼저 골라주세요.'
              : shouldShowDurationPrompt
                ? '당일치기부터 2박 3일까지 여행 기간을 선택해 주세요.'
                : shouldShowTravelMonthPrompt
                  ? '여행 예정 월을 선택해 주세요.'
                : '동행자, 관심사, 걷는 정도를 입력해 주세요.'}
          </p>
        </div>
      </section>
    )
  }

  return (
    <section
      ref={planResultPanelRef}
      aria-labelledby="generated-plan-title"
      className="lovv-itinerary-panel flex h-full min-h-[680px] flex-col overflow-hidden rounded-[16px] border border-lv-line xl:min-h-0"
    >
      <div className="shrink-0 border-b border-lv-line bg-white px-6 py-6">
        <div className="grid grid-cols-[1fr_auto] items-start gap-5 max-md:grid-cols-1">
          <div>
            <p className="text-sm font-semibold text-lv-ink">맞춤 일정 결과</p>
            <h3
              id="generated-plan-title"
              className="mt-2 break-keep text-2xl font-bold leading-8 text-lv-ink max-sm:text-xl max-sm:leading-7"
            >
              {planDestinationName ?? '생성된 일정 요약'}
            </h3>
            <p className="sr-only break-keep text-sm leading-6 text-lv-ink max-sm:text-[13px]">챗봇에서 정리된 조건을 바탕으로, 핵심 흐름만 압축해서 보여줍니다.</p>
          </div>
          <span className="inline-flex h-8 items-center text-[13px] font-semibold text-lv-mute">
            {planDraft.dayCount}일 구성
          </span>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {[
            plannerCityContext
              ? `${plannerCityContext.cityName} 중심`
              : `${plannerPreferenceLabel} 중심`,
            planDraft.intensityLabel,
            shouldAskFestivalTheme ? `${planDraft.festivalThemeLabel} 반영` : null,
            `${plannerPreferenceProfile.selectedThemeIds.length}개 테마 반영`,
          ].filter((item): item is string => Boolean(item)).map((item) => (
            <span
              key={item}
              className="inline-flex min-h-8 min-w-0 items-center rounded-full border border-lv-line bg-white px-3 py-1 break-keep text-[12px] font-bold leading-4 text-lv-ink"
            >
              {item}
            </span>
          ))}
        </div>

        {planDraft.userNotice && planDraft.userNotice.length > 0 && (
          <div className="mt-4 rounded-[12px] border border-lv-line bg-lv-canvas px-4 py-3 text-[13px] leading-5 text-lv-sub">
            {planDraft.userNotice.map((notice, i) => (
              <p key={i}>{notice}</p>
            ))}
          </div>
        )}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-6 py-6">
        <h4 className="sr-only break-keep max-sm:text-lg max-sm:leading-6">{currentPlanTitle}</h4>
        <span className="sr-only">총 {planDraft.stops.length}개 코스</span>

        <details className="mt-2 rounded-[10px] border border-lv-line px-4 py-3">
          <summary className="cursor-pointer text-[12px] font-bold text-lv-brand-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lv-ink">
            추천 기준 보기
          </summary>
          <p className="mt-2 break-keep text-sm font-semibold leading-6 text-lv-ink max-sm:text-[13px]">
            {planDraft.summary}
          </p>
        </details>

        <section
          aria-labelledby="generated-plan-summary-title"
          className="mt-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h5
                id="generated-plan-summary-title"
                className="break-keep text-lg font-bold leading-7 text-lv-ink"
              >
                일차별 핵심 흐름
              </h5>
            </div>
            <span className="rounded-full border border-lv-line bg-white px-4 py-2 text-[12px] font-bold text-lv-ink">
              {planDraft.dayCount}일 요약
            </span>
          </div>

          <ol className="mt-4 grid gap-3" aria-label="일차별 일정 요약">
            {planDraft.days.map((day) => (
              <li
                key={day.day}
                className="grid grid-cols-[42px_minmax(0,1fr)_auto] items-start gap-3 rounded-[12px] border border-lv-line bg-white px-4 py-3 transition hover:border-lv-line max-sm:grid-cols-[38px_minmax(0,1fr)]"
              >
                <span className="flex size-9 items-center justify-center rounded-full border border-lv-line bg-white text-sm font-bold text-lv-ink">
                  {day.day}
                </span>
                <div className="min-w-0">
                  <p className="break-keep text-sm font-bold leading-6 text-lv-ink">
                    {day.title}
                  </p>
                  <details className="mt-1">
                    <summary className="cursor-pointer text-[12px] font-bold leading-5 text-lv-sub focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lv-ink">
                      흐름 보기
                    </summary>
                    <p className="mt-1 break-keep text-[13px] font-semibold leading-5 text-lv-sub">
                      {day.summary}
                    </p>
                  </details>
                </div>
                <span className="rounded-full border border-lv-line bg-white px-3 py-1 text-[12px] font-bold text-lv-ink max-sm:col-start-2 max-sm:w-fit">
                  {day.stops.length}개 코스
                </span>
              </li>
            ))}
          </ol>

          <button
            type="button"
            onClick={openPlanDetailView}
            className="mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-[10px] border border-transparent bg-lv-brand px-5 text-sm font-bold text-white transition hover:bg-lv-brand-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lv-ink hover:bg-lv-brand-ink"
          >
            세부 일정 보기
          </button>
        </section>

        <div className="sr-only">
          {/* Feedback Card */}
          <div className="mt-6 rounded-[12px] border border-lv-line bg-lv-canvas p-5">
            <p className="break-keep text-sm font-bold text-lv-ink">
              {t('feedback.title')}
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2 max-sm:grid-cols-1">
              {feedbackChips.map((chip) => {
                const isSelected = activeThemeIds?.includes(chip.id as ThemeId)
                return (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => handleChipClick(chip.id as ThemeId)}
                    className={`inline-flex min-h-10 items-center justify-center rounded-[8px] border px-3 text-[12px] font-bold transition focus-visible:outline focus-visible:outline-2 ${
 isSelected
 ? 'border-lv-brand bg-lv-brand-soft text-lv-ink'
 : 'border-lv-line bg-white text-lv-ink/80 hover:bg-lv-brand-soft'
 }`}
                  >
                    {chip.label}
                  </button>
                )
              })}
            </div>
            <div className="mt-2">
              <button
                type="button"
                onClick={handleNegativeClick}
                className="inline-flex min-h-10 w-full items-center justify-center rounded-[8px] border border-gray-200 bg-white px-3 text-[12px] font-bold text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition focus-visible:outline focus-visible:outline-2"
              >
                {t('feedback.chip_negative')}
              </button>
            </div>
            <p className="mt-2 break-keep text-[10px] font-semibold leading-4 text-lv-sub">
              {t('feedback.guide_note')}
            </p>
            {feedbackNotice && (
              <p aria-live="polite" className="mt-2 text-[11px] font-bold text-lv-brand-ink">
                {feedbackNotice}
              </p>
            )}
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 max-md:grid-cols-1">
            <button
              type="button"
              aria-pressed={isCurrentPlanLiked}
              onClick={toggleGeneratedPlanLike}
              className={`inline-flex min-h-12 items-center justify-center rounded-full border px-5 text-sm font-bold text-lv-ink transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lv-ink ${
 isCurrentPlanLiked
 ? 'border-lv-line bg-lv-brand text-white hover:bg-lv-brand-ink'
 : 'border-lv-line bg-white hover:border-lv-brand hover:bg-lv-brand-soft'
 }`}
            >
              {isCurrentPlanLiked ? '좋아요 취소' : '좋아요'}
            </button>
            <button
              type="button"
              onClick={isCurrentPlanSaved ? openMyPage : saveGeneratedPlan}
              disabled={isPlanSaving}
              className={`inline-flex min-h-12 items-center justify-center rounded-[10px] border border-transparent bg-lv-brand px-5 text-sm font-bold text-white transition hover:bg-lv-brand-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lv-ink ${
 isPlanSaving
 ? 'disabled:cursor-wait disabled:opacity-75'
 : ''
 } hover:bg-lv-brand-ink`}
            >
              {isPlanSaving && (
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-lv-ink" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              )}
              {isCurrentPlanSaved ? '마이페이지로 이동' : isPlanSaving ? '저장 중...' : '마이페이지에 저장'}
            </button>
            <button
              type="button"
              onClick={() => resetPlannerFlow()}
              className="inline-flex min-h-12 items-center justify-center rounded-full border border-lv-line bg-white px-5 text-sm font-bold text-lv-ink transition hover:border-lv-brand hover:bg-lv-brand-soft focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lv-ink max-md:col-span-1 md:col-span-2"
            >
              일정 다시짜기
            </button>
          </div>

          {savedPlanNotice ? (
            <p aria-live="polite" className="mt-4 break-keep text-sm font-bold leading-6 text-lv-ink">
              {savedPlanNotice}
            </p>
          ) : null}
        </div>
      </div>
    </section>
  )
}

// EOF: PlannerTimelineView.tsx
