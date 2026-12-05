/**
 * @file AppHeader.tsx
 * @description Header component containing the site logo, central navigation buttons, and user session menu.
 * @lastModified 2026-06-23
 */

import { useState, type MouseEvent } from 'react'
import type { LovvUser } from '../types/app'
import { useUiToggleStore } from '../store/uiToggleStore'
import { User, LogOut, Menu, X } from 'lucide-react'
import type { View } from '../types/app'
import { useTranslation } from 'react-i18next'
import { LanguageSelector } from './LanguageSelector'

type AppHeaderProps = {
  goHome: (event?: MouseEvent<HTMLElement>) => void
  currentProviderLabel: string
  currentUser: LovvUser | null
  openMyPage: () => void
  signOut: () => void
  activeView: View
  openMap: () => void
  openPlanner: () => void
  openRecommendation: () => void
}

/**
 * Shared AppHeader navigation component.
 */
export function AppHeader({
  goHome,
  currentProviderLabel,
  currentUser,
  openMyPage,
  signOut,
  activeView,
  openMap,
  openPlanner,
  openRecommendation,
}: AppHeaderProps) {
  const { t } = useTranslation()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  
  // Session menu state from central store
  const isSessionMenuOpen = useUiToggleStore((state) => state.isSessionMenuOpen)
  const toggleSessionMenu = useUiToggleStore((state) => state.toggleSessionMenu)
  const headerFontClass =
    activeView === 'planner' || activeView === 'chat'
      ? 'lovv-font-suit'
      : activeView === 'map' || activeView === 'mypage'
        ? 'lovv-font-numeric'
        : 'lovv-font-pretendard'

  const handleMobileNavClick = (callback: () => void) => {
    setIsMobileMenuOpen(false)
    callback()
  }

  return (
    <header className={`fixed inset-x-0 top-0 z-50 border-b border-white/60 bg-white/40 shadow-[0_8px_32px_-24px_rgba(51,39,30,0.25)] backdrop-blur-2xl ${headerFontClass}`}>
      <div className="relative mx-auto flex items-center min-h-[58px] max-w-[1440px] px-9 py-1 max-lg:px-8 max-sm:px-4">
        {/* Left: Logo */}
        <div className="flex justify-start">
          <a
            href="/home"
            aria-label="Lovv home"
            onClick={(e) => {
              setIsMobileMenuOpen(false)
              goHome(e)
            }}
            className="flex h-10 w-[74px] shrink-0 items-center overflow-hidden"
          >
            <span className="text-[24px] font-black leading-none tracking-[-0.03em] text-[#1F5F4A]">Lovv</span>
          </a>
        </div>

        {/* Left: Navigation (Desktop only) */}
        <nav className="ml-8 hidden md:flex items-center gap-7 max-lg:gap-5" role="navigation" aria-label="메인 메뉴">
          <button
            type="button"
            onClick={openMap}
            className={`min-h-10 text-sm font-bold transition-all relative py-1 whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#1F5F4A] ${
              activeView === 'map'
                ? 'text-[#1F5F4A] font-black'
                : 'text-[#1D2421] hover:text-[#1F5F4A]'
            }`}
          >
            {t('common.search_cities')}
            {activeView === 'map' && (
              <span className="absolute bottom-0 left-0 right-0 h-[3px] rounded-full bg-[#1F5F4A]" />
            )}
          </button>
          <button
            type="button"
            onClick={openPlanner}
            className={`min-h-10 text-sm font-bold transition-all relative py-1 whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#1F5F4A] ${
              activeView === 'planner' || activeView === 'chat'
                ? 'text-[#1F5F4A] font-black'
                : 'text-[#1D2421] hover:text-[#1F5F4A]'
            }`}
          >
            {t('common.plan_itinerary')}
            {(activeView === 'planner' || activeView === 'chat') && (
              <span className="absolute bottom-0 left-0 right-0 h-[3px] rounded-full bg-[#1F5F4A]" />
            )}
          </button>
          <button
            type="button"
            onClick={openRecommendation}
            className={`min-h-10 text-sm font-bold transition-all relative py-1 whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#1F5F4A] ${
              activeView === 'recommendation'
                ? 'text-[#1F5F4A] font-black'
                : 'text-[#1D2421] hover:text-[#1F5F4A]'
            }`}
          >
            {t('common.recommendation')}
            {activeView === 'recommendation' && (
              <span className="absolute bottom-0 left-0 right-0 h-[3px] rounded-full bg-[#1F5F4A]" />
            )}
          </button>
        </nav>

        {/* Right: Session Menu & Language Selector */}
        <div className="ml-auto flex items-center justify-end gap-3.5">
          <LanguageSelector />
          
          {/* Desktop User Avatar */}
          <div className="relative shrink-0 hidden md:block">
            <button
              type="button"
              aria-haspopup="menu"
              aria-expanded={isSessionMenuOpen}
              aria-label={`현재 세션: ${currentProviderLabel} 메뉴 열기`}
              onClick={toggleSessionMenu}
              className="flex size-10 shrink-0 items-center justify-center rounded-full border border-white/50 bg-[#1F5F4A] text-sm font-black text-white shadow-[0_4px_14px_-4px_rgba(243,107,18,0.4)] transition-all duration-200 hover:scale-105 hover:bg-[#2F7A60] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D2421]"
            >
              <span className="flex size-8 items-center justify-center rounded-full bg-[#FFFFFF]/95 text-[12px] font-black text-[#174A3A] shadow-sm">
                {currentUser?.avatarInitial ?? 'M'}
              </span>
            </button>

            {/* Session dropdown menu overlay */}
            <div
              role="menu"
              aria-label="세션 메뉴"
              className={`absolute right-0 top-[calc(100%+10px)] z-30 grid min-w-[180px] gap-1.5 rounded-[20px] border border-white/70 bg-white/75 p-2 shadow-[0_20px_50px_-24px_rgba(51,39,30,0.35)] backdrop-blur-xl transition-all duration-150 origin-top-right ${
                isSessionMenuOpen
                  ? 'visible opacity-100 scale-100 translate-y-0'
                  : 'invisible opacity-0 scale-95 -translate-y-1'
              }`}
            >
              <button
                type="button"
                role="menuitem"
                onClick={openMyPage}
                className="inline-flex min-h-10 w-full items-center justify-start gap-2.5 rounded-[14px] px-3.5 text-sm font-bold text-[#1D2421] transition-colors hover:bg-[#EEF3F0]/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#1D2421]"
              >
                <User className="size-4 shrink-0 text-[#174A3A]" />
                {t('common.mypage')}
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={signOut}
                className="inline-flex min-h-10 w-full items-center justify-start gap-2.5 rounded-[14px] px-3.5 text-sm font-bold text-[#174A3A] transition-colors hover:bg-[#DFE9E3]/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#1D2421]"
              >
                <LogOut className="size-4 shrink-0 text-[#174A3A]" />
                {t('common.logout')}
              </button>
            </div>
          </div>

          {/* Mobile Hamburger Menu Toggle Button */}
          <button
            type="button"
            aria-expanded={isMobileMenuOpen}
            aria-label="모바일 내비게이션 토글"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-white/50 bg-[#FFFFFF]/60 text-[#1D2421] shadow-sm transition hover:border-[#C9D6CF] hover:bg-[#EEF3F0]/40 md:hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D2421]"
          >
            {isMobileMenuOpen ? <X className="size-5 text-[#174A3A]" /> : <Menu className="size-5 text-[#174A3A]" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Overlay */}
      {isMobileMenuOpen && (
        <div className="border-t border-white/30 bg-[#FFFFFF]/95 px-6 py-5 shadow-inner backdrop-blur-2xl md:hidden animate-[lovv-chip-in_0.2s_ease-out] flex flex-col gap-5">
          <nav className="flex flex-col gap-1.5" role="navigation" aria-label="모바일 메인 메뉴">
            <button
              type="button"
              onClick={() => handleMobileNavClick(openMap)}
              className={`flex min-h-12 w-full items-center rounded-[14px] px-4 text-base font-bold transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#1F5F4A] ${
                activeView === 'map'
                  ? 'bg-[#EEF3F0] text-[#1F5F4A] font-black'
                  : 'text-[#1D2421] hover:bg-[#EEF3F0]/40'
              }`}
            >
              {t('common.search_cities')}
            </button>
            <button
              type="button"
              onClick={() => handleMobileNavClick(openPlanner)}
              className={`flex min-h-12 w-full items-center rounded-[14px] px-4 text-base font-bold transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#1F5F4A] ${
                activeView === 'planner' || activeView === 'chat'
                  ? 'bg-[#EEF3F0] text-[#1F5F4A] font-black'
                  : 'text-[#1D2421] hover:bg-[#EEF3F0]/40'
              }`}
            >
              {t('common.plan_itinerary')}
            </button>
            <button
              type="button"
              onClick={() => handleMobileNavClick(openRecommendation)}
              className={`flex min-h-12 w-full items-center rounded-[14px] px-4 text-base font-bold transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#1F5F4A] ${
                activeView === 'recommendation'
                  ? 'bg-[#EEF3F0] text-[#1F5F4A] font-black'
                  : 'text-[#1D2421] hover:bg-[#EEF3F0]/40'
              }`}
            >
              {t('common.recommendation')}
            </button>
          </nav>

          <hr className="border-t border-[#C9D6CF]/20" />

          {/* User Session Block on Mobile Drawer */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-3 px-4 py-2">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#1F5F4A] text-sm font-black text-[#FFFFFF]">
                {currentUser?.avatarInitial ?? 'M'}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-black text-[#1D2421]">
                  {currentUser?.name ?? 'Guest User'}
                </p>
                <p className="truncate text-[11px] font-semibold text-[#5A635E]/70">
                  {currentProviderLabel} 계정
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 mt-1.5">
              <button
                type="button"
                onClick={() => handleMobileNavClick(openMyPage)}
                className="flex min-h-11 items-center justify-center gap-2 rounded-[14px] border border-[#C9D6CF]/40 bg-[#FFFFFF] text-sm font-black text-[#1D2421] transition hover:bg-[#EEF3F0]/40"
              >
                <User className="size-4 text-[#174A3A]" />
                {t('common.mypage')}
              </button>
              <button
                type="button"
                onClick={() => handleMobileNavClick(signOut)}
                className="flex min-h-11 items-center justify-center gap-2 rounded-[14px] border border-[#C9D6CF]/40 bg-[#FFFFFF] text-sm font-black text-[#174A3A] transition hover:bg-[#DFE9E3]/40"
              >
                <LogOut className="size-4 text-[#174A3A]" />
                {t('common.logout')}
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}

// EOF: AppHeader.tsx
