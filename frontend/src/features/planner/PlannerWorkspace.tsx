/**
 * @file PlannerWorkspace.tsx
 * @description Planner workspace coordinating chat, generation progress, and itinerary summaries.
 * @author JJonyeok2
 * @lastModified 2026-07-15
 */

import { useEffect, useRef } from 'react'
import type { FormEvent, MouseEvent } from 'react'
import { getPlannerStepClassName } from './plannerModel'
import type { PlannerStepTone } from './plannerModel'
import type { PlannerCityContext } from '../map-city/smallCities'
import type {
  ChatMessage,
  FestivalThemeChoice,
  MockConditionExtraction,
  PlanDraft,
  PlannerStepStatus,
  PreferenceProfile,
  ThemeId,
} from '../../shared/types/app'
import { PlannerChatInterface } from './PlannerChatInterface'
import { PlannerTimelineView } from './PlannerTimelineView'

const plannerStepToneByThemeId: Partial<Record<ThemeId, PlannerStepTone>> = {
  food_local: 'orange',
  nature_trekking: 'green',
  history_tradition: 'brown',
  healing_rest: 'teal',
  sea_coast: 'blue',
  art_sense: 'purple',
}

const getPlannerStepToneForTheme = (themeId: ThemeId | undefined): PlannerStepTone =>
  (themeId ? plannerStepToneByThemeId[themeId] : undefined) ?? 'orange'

export type PlannerStateStep = {
  id: string
  label: string
  status: PlannerStepStatus
  statusLabel: string
  body: string
  chips: string[]
}

type PlannerWorkspaceProps = {
  plannerFlowKey: string
  goHome: (event?: MouseEvent<HTMLElement>) => void
  plannerCityContext: PlannerCityContext | null
  shouldAskFestivalTheme: boolean
  plannerPreferenceLabel: string
  plannerStateSteps: PlannerStateStep[]
  chatMessages: ChatMessage[]
  shouldShowFestivalPrompt: boolean
  festivalThemeChoice: FestivalThemeChoice
  selectedDurationLabel: string | null
  submitChatMessage: (message: string) => void
  submitGuidedPlannerChoices: (choices: {
    durationLabel: string
    travelMonth: number
    festivalChoice: Exclude<FestivalThemeChoice, 'undecided'>
  }) => void
  shouldShowDurationPrompt: boolean
  shouldShowTravelMonthPrompt: boolean
  isPlannerReady: boolean
  planDraft: PlanDraft
  plannerConditionExtraction: MockConditionExtraction | null
  chatInput: string
  setChatInput: (value: string) => void
  selectedTravelMonth: number | null
  hasGuidedPlannerChoices: boolean
  canSubmitChatInput: boolean
  submitChatForm: (event: FormEvent<HTMLFormElement>) => void
  currentPlanTitle: string
  plannerPreferenceProfile: PreferenceProfile
  openPlanDetailView: () => void
  isCurrentPlanLiked: boolean
  toggleGeneratedPlanLike: () => void
  resetPlannerFlow: () => void
  saveGeneratedPlan: () => void
  isCurrentPlanSaved: boolean
  isPlanSaving?: boolean
  openMyPage: () => void
  savedPlanNotice: string | null
  isPlannerLoading: boolean
  planDestinationName?: string
  activeThemeIds?: ThemeId[]
  onAddThemePreference?: (themeId: ThemeId) => void
  onRemoveThemePreferences?: (themeIdsToRemove: ThemeId[]) => void
  selectClarificationOption: (messageId: string, optionId: string) => void
}

export function PlannerWorkspace({
  plannerFlowKey,
  goHome,
  plannerCityContext,
  shouldAskFestivalTheme,
  plannerPreferenceLabel,
  plannerStateSteps,
  chatMessages,
  shouldShowFestivalPrompt,
  festivalThemeChoice,
  selectedDurationLabel,
  submitChatMessage,
  submitGuidedPlannerChoices,
  shouldShowDurationPrompt,
  shouldShowTravelMonthPrompt,
  isPlannerReady,
  planDraft,
  plannerConditionExtraction,
  chatInput,
  setChatInput,
  selectedTravelMonth,
  hasGuidedPlannerChoices,
  canSubmitChatInput,
  submitChatForm,
  currentPlanTitle,
  plannerPreferenceProfile,
  openPlanDetailView,
  isCurrentPlanLiked,
  toggleGeneratedPlanLike,
  resetPlannerFlow,
  saveGeneratedPlan,
  isCurrentPlanSaved,
  isPlanSaving = false,
  openMyPage,
  savedPlanNotice,
  isPlannerLoading,
  planDestinationName,
  activeThemeIds,
  onAddThemePreference,
  onRemoveThemePreferences,
  selectClarificationOption,
}: PlannerWorkspaceProps) {
  const chatScrollRef = useRef<HTMLDivElement | null>(null)
  const planResultPanelRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const el = chatScrollRef.current
    if (el) {
      el.scrollTop = el.scrollHeight
    }
  }, [chatMessages])

  useEffect(() => {
    if (!isPlannerReady) return
    const el = planResultPanelRef.current
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    }
  }, [isPlannerReady])

  const activeThemes =
    activeThemeIds && activeThemeIds.length > 0
      ? activeThemeIds
      : plannerPreferenceProfile?.selectedThemeIds ?? []
  const getStepTone = (stepIndex: number) =>
    getPlannerStepToneForTheme(activeThemes[stepIndex % Math.max(activeThemes.length, 1)])

  const renderPlannerStateHeader = () => (
    <section
      aria-label="Planner State"
      data-testid="chat-planner-summary"
      className="min-w-0 border-b border-lv-line pb-5"
    >
      <div className="flex items-end justify-between gap-8 max-xl:flex-col max-xl:items-start">
        <div className="min-w-0">
          <h2
            id="chat-title"
            className="break-keep text-[26px] font-black leading-9 tracking-[-0.02em] text-lv-ink max-sm:text-[22px] max-sm:leading-8"
          >
            일정 생성하기
          </h2>
          <p className="mt-1 break-keep text-[14px] font-medium leading-6 text-lv-sub">
            {plannerCityContext
              ? shouldAskFestivalTheme
                ? `${plannerCityContext.cityName} 상세 정보를 기준으로 축제 포함 여부와 여행 기간을 먼저 정리합니다.`
                : `${plannerCityContext.cityName} 상세 정보를 기준으로 여행 기간만 먼저 정리합니다.`
              : `${plannerPreferenceLabel} 기준 테마로 축제 포함 여부와 여행 기간을 먼저 정리합니다.`}
          </p>
        </div>

        <ol
          aria-label="AI 일정 진행 상태"
          className="flex shrink-0 items-center gap-0 max-md:w-full max-md:overflow-x-auto"
        >
          {plannerStateSteps.map((step, index) => (
            <li
              key={step.id}
              className={`flex min-w-0 shrink-0 items-center ${getPlannerStepClassName(step.status, getStepTone(index))}`}
            >
              {index > 0 ? (
                <span
                  aria-hidden="true"
                  className={`mx-3 h-px w-10 ${step.status === 'pending' ? 'bg-lv-line' : 'bg-lv-brand'}`}
                />
              ) : null}
              <span
                className={`flex size-7 shrink-0 items-center justify-center rounded-full border text-[12px] font-bold ${
                  step.status === 'completed'
                    ? 'border-lv-brand bg-lv-brand text-white'
                    : step.status === 'active'
                      ? 'border-lv-brand bg-white text-lv-brand-ink'
                      : 'border-lv-line bg-white text-lv-mute'
                }`}
                aria-hidden="true"
              >
                {step.status === 'completed' ? '✓' : index + 1}
              </span>
              <span className="ml-2 min-w-0">
                <h3 className={`whitespace-nowrap text-[14px] leading-5 ${step.status === 'pending' ? 'font-medium' : 'font-bold'}`}>
                  {step.label}
                </h3>
                <span className="sr-only">{step.statusLabel}</span>
                {step.body ? <span className="sr-only">{step.body}</span> : null}
                {step.chips.map((chip) => (
                  <span key={`${step.id}-${chip}`} className="sr-only">{chip}</span>
                ))}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )

  return (
    <section
      id="chat"
      aria-labelledby="chat-title"
      className="mx-auto min-h-dvh max-w-[1500px] px-16 pb-16 pt-[104px] max-lg:px-8 max-sm:px-5"
    >
      <div data-testid="chat-workspace" className="space-y-5">
        <button
          type="button"
          onClick={goHome}
          className="text-[13px] font-semibold text-lv-sub transition hover:text-lv-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lv-ink"
        >
          ← 이전으로 돌아가기
        </button>
        {renderPlannerStateHeader()}
        <div
          data-testid="chat-top-grid"
          className="grid min-h-[680px] grid-cols-[minmax(0,1.6fr)_minmax(360px,0.74fr)] items-stretch gap-6 xl:h-[min(760px,calc(100dvh-9rem))] max-xl:grid-cols-1 max-xl:h-auto"
        >
          <PlannerChatInterface
            key={plannerFlowKey}
            chatScrollRef={chatScrollRef}
            chatMessages={chatMessages}
            shouldShowFestivalPrompt={shouldShowFestivalPrompt}
            festivalThemeChoice={festivalThemeChoice}
            selectedDurationLabel={selectedDurationLabel}
            submitChatMessage={submitChatMessage}
            submitGuidedPlannerChoices={submitGuidedPlannerChoices}
            shouldShowDurationPrompt={shouldShowDurationPrompt}
            shouldShowTravelMonthPrompt={shouldShowTravelMonthPrompt}
            selectedTravelMonth={selectedTravelMonth}
            isPlannerReady={isPlannerReady}
            planDraft={planDraft}
            plannerConditionExtraction={plannerConditionExtraction}
            chatInput={chatInput}
            setChatInput={setChatInput}
            hasGuidedPlannerChoices={hasGuidedPlannerChoices}
            canSubmitChatInput={canSubmitChatInput}
            submitChatForm={submitChatForm}
            isPlannerLoading={isPlannerLoading}
            shouldAskFestivalTheme={shouldAskFestivalTheme}
            onSelectClarificationOption={selectClarificationOption}
          />
          <PlannerTimelineView
            planResultPanelRef={planResultPanelRef}
            isPlannerLoading={isPlannerLoading}
            hasGuidedPlannerChoices={hasGuidedPlannerChoices}
            isPlannerReady={isPlannerReady}
            shouldAskFestivalTheme={shouldAskFestivalTheme}
            shouldShowTravelMonthPrompt={shouldShowTravelMonthPrompt}
            planDestinationName={planDestinationName}
            plannerCityContext={plannerCityContext}
            plannerPreferenceLabel={plannerPreferenceLabel}
            planDraft={planDraft}
            plannerPreferenceProfile={plannerPreferenceProfile}
            currentPlanTitle={currentPlanTitle}
            openPlanDetailView={openPlanDetailView}
            isCurrentPlanLiked={isCurrentPlanLiked}
            toggleGeneratedPlanLike={toggleGeneratedPlanLike}
            saveGeneratedPlan={saveGeneratedPlan}
            isCurrentPlanSaved={isCurrentPlanSaved}
            isPlanSaving={isPlanSaving}
            openMyPage={openMyPage}
            savedPlanNotice={savedPlanNotice}
            resetPlannerFlow={resetPlannerFlow}
            shouldShowFestivalPrompt={shouldShowFestivalPrompt}
            shouldShowDurationPrompt={shouldShowDurationPrompt}
            activeThemeIds={activeThemeIds}
            onAddThemePreference={onAddThemePreference}
            onRemoveThemePreferences={onRemoveThemePreferences}
          />
        </div>
      </div>
    </section>
  )
}

// EOF: PlannerWorkspace.tsx
