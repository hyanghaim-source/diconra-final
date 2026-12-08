import React, { useState } from 'react';
import {
  ArrowRight,
  Bell,
  BookOpen,
  ChevronRight,
  Heart,
  Laptop,
  Layers,
  Package,
  PenTool,
  Plus,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { IMG_HERO_NOTEBOOK } from '../data/seed';
import { usePagework } from '../store/usePageworkStore';
import { FeedCategory, QuickCategory } from '../types/pagework';
import { ProductImage } from './ProductImage';

const QUICK_CATEGORIES: {
  label: QuickCategory;
  feedCat: FeedCategory;
  icon: React.ComponentType<{ className?: string }>;
  tint: string;
}[] = [
  { label: '노트·다이어리', feedCat: '문구·노트', icon: BookOpen, tint: 'bg-[#F5F0FA] text-[#6D28D9]' },
  { label: '필기류·펜', feedCat: '필기구', icon: PenTool, tint: 'bg-[#FEF3C7] text-[#B45309]' },
  { label: '문구 세트', feedCat: '문구 세트', icon: Layers, tint: 'bg-[#CCFBF1] text-[#0F766E]' },
  { label: '생활잡화', feedCat: '생활잡화', icon: Package, tint: 'bg-[#F3EEE6] text-[#52525B]' },
  { label: '디지털 기기', feedCat: '디지털 기기', icon: Laptop, tint: 'bg-[#E0E7FF] text-[#4338CA]' },
];

export function HomeView() {
  const {
    products,
    wishlistIds,
    notifications,
    profile,
    navigateToFeed,
    openProductDetail,
    toggleWishlist,
    addToCart,
    setMembershipModalOpen,
    markAllNotificationsRead,
  } = usePagework();

  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [searchInput, setSearchInput] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const bestSetProducts = products.filter((p) => p.isBestSet).slice(0, 2);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchModalOpen(false);
    navigateToFeed('전체', searchInput.trim());
  };

  return (
    <div className="pb-24">
      {/* 상단 띠 배너 */}
      <button
        type="button"
        onClick={() => setMembershipModalOpen(true)}
        className="w-full h-9 px-4 bg-[#6D28D9] text-white flex items-center justify-between text-[12px] font-medium hover:bg-[#5B21B6] transition-colors"
      >
        <span className="truncate">
          회원 가입 시 자체 제작 전 품목 상시 15% 회원 특가
        </span>
        <span className="shrink-0 ml-2 inline-flex items-center gap-0.5 font-bold text-[#CCFBF1] whitespace-nowrap">
          30초 가입 <ChevronRight className="w-3.5 h-3.5" />
        </span>
      </button>

      {/* 브랜드 헤더 */}
      <header className="sticky top-0 z-20 h-13 px-4 bg-[#FAF7F2]/95 backdrop-blur-md border-b border-[#E7E1D8] flex items-center justify-between">
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="text-[19px] font-extrabold tracking-tight text-[#18181B] whitespace-nowrap shrink-0"
        >
          PAGEWORK
        </button>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setSearchModalOpen(true)}
            aria-label="상품 검색"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[#18181B] hover:text-[#6D28D9] transition-colors"
          >
            <Search className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setNotifOpen(true);
              markAllNotificationsRead();
            }}
            aria-label="알림 보기"
            className="relative min-h-[44px] min-w-[44px] flex items-center justify-center text-[#18181B] hover:text-[#6D28D9] transition-colors"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-[#EF4444]" />
            )}
          </button>
        </div>
      </header>

      <div className="px-4 pt-4 space-y-5">
        {/* 히어로 배너 */}
        <section className="relative rounded-2xl overflow-hidden border border-[#E7E1D8] bg-[#18181B] aspect-[16/10]">
          <ProductImage
            src={IMG_HERO_NOTEBOOK}
            alt="2026 신학기 시험기간 에디션 120g 스튜디오 노트 컬렉션"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/15" />
          <div className="absolute inset-0 p-5 flex flex-col justify-end text-white">
            <p className="text-[12px] font-semibold text-[#CCFBF1] mb-1">
              2026 신학기 · 시험기간 에디션
            </p>
            <h1 className="text-[20px] leading-[1.3] font-bold tracking-tight text-balance max-w-[260px] mb-3">
              몰입을 부르는 120g 스튜디오 노트 컬렉션
            </h1>
            <div>
              <button
                type="button"
                onClick={() => navigateToFeed('문구·노트', '')}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-white text-[#18181B] text-[13px] font-bold inline-flex items-center gap-1.5 hover:bg-[#F5F0FA] active:scale-[0.98] transition-all whitespace-nowrap"
              >
                시즌 베스트 보기
                <ArrowRight className="w-4 h-4 text-[#6D28D9]" />
              </button>
            </div>
          </div>
        </section>

        {/* 멤버십 혜택 카드 */}
        <section className="rounded-2xl bg-[#F5F0FA] border border-[#E4D8F5] p-4 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#6D28D9]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>PAGEWORK 멤버십 혜택</span>
              </div>
              <p className="text-[14px] font-bold leading-snug text-[#18181B] text-balance">
                전체 구매자의 84%가 회원 혜택으로 평균{' '}
                <span className="text-[#6D28D9] tabular-nums">12,400원</span> 절약 중
              </p>
            </div>
            <span className="shrink-0 px-2 py-1 rounded-md bg-[#CCFBF1] text-[#0F766E] text-[11px] font-bold whitespace-nowrap">
              상시 15% 할인
            </span>
          </div>
          <button
            type="button"
            onClick={() => setMembershipModalOpen(true)}
            className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#6D28D9] text-white text-[13px] font-bold hover:bg-[#5B21B6] active:scale-[0.99] transition-all"
          >
            {profile.memberVerified
              ? `${profile.nickname}님 · 회원 15% 특가 적용 중 (혜택 확인)`
              : '지금 회원 가입하고 15% 받기'}
          </button>
        </section>

        {/* 5개 카테고리 퀵 아이콘 */}
        <section aria-label="카테고리 빠른 이동">
          <div className="grid grid-cols-5 gap-1.5">
            {QUICK_CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              return (
                <button
                  key={cat.label}
                  type="button"
                  onClick={() => navigateToFeed(cat.feedCat, '')}
                  className="min-h-[72px] flex flex-col items-center justify-center gap-1.5 rounded-xl py-2 px-1 hover:bg-white transition-colors"
                >
                  <div
                    className={`w-11 h-11 rounded-2xl flex items-center justify-center ${cat.tint}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-medium text-[#18181B] tracking-tight text-center leading-tight whitespace-nowrap">
                    {cat.label}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* 이번 주 베스트 문구 세트 */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-bold text-[#18181B]">
              이번 주 베스트 문구 세트
            </h2>
            <button
              type="button"
              onClick={() => navigateToFeed('문구 세트', '')}
              className="min-h-[40px] px-1 inline-flex items-center gap-0.5 text-[12px] font-semibold text-[#6D28D9] whitespace-nowrap"
            >
              전체보기 <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {bestSetProducts.map((product) => {
              const isWished = wishlistIds.includes(product.id);
              return (
                <article
                  key={product.id}
                  onClick={() => openProductDetail(product.id)}
                  className="group cursor-pointer rounded-2xl bg-white border border-[#E7E1D8] overflow-hidden flex flex-col transition-transform active:scale-[0.99]"
                >
                  <div className="relative aspect-[4/3] bg-[#F3EEE6] overflow-hidden">
                    <ProductImage src={product.imageUrl} alt={product.name} />
                    <button
                      type="button"
                      aria-label={isWished ? '찜 해제' : '찜하기'}
                      onClick={(e) => {
                        e.stopPropagation();
                        void toggleWishlist(product.id);
                      }}
                      className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white/90 backdrop-blur-xs flex items-center justify-center text-[#18181B] shadow-xs"
                    >
                      <Heart
                        className={`w-4 h-4 ${
                          isWished ? 'fill-[#7C3AED] text-[#7C3AED]' : 'text-[#52525B]'
                        }`}
                      />
                    </button>
                  </div>
                  <div className="p-3 flex-1 flex flex-col justify-between gap-2">
                    <div>
                      <span className="inline-block text-[10px] font-bold text-[#0F766E] bg-[#CCFBF1] px-1.5 py-0.5 rounded mb-1">
                        {product.badge}
                      </span>
                      <h3 className="text-[13px] font-bold text-[#18181B] leading-snug line-clamp-2">
                        {product.name}
                      </h3>
                    </div>
                    <div className="flex items-end justify-between gap-1 pt-1">
                      <div>
                        <div className="text-[11px] text-[#71717A] line-through tabular-nums">
                          {product.originalPrice.toLocaleString()}원
                        </div>
                        <div className="text-[14px] font-extrabold text-[#18181B] tabular-nums">
                          {product.memberPrice.toLocaleString()}원
                        </div>
                      </div>
                      <button
                        type="button"
                        aria-label={`${product.name} 장바구니 담기`}
                        onClick={(e) => {
                          e.stopPropagation();
                          void addToCart(product.id);
                        }}
                        className="w-8 h-8 rounded-xl bg-[#F5F0FA] text-[#6D28D9] flex items-center justify-center hover:bg-[#6D28D9] hover:text-white transition-colors shrink-0"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>

      {/* 검색 모달 */}
      {searchModalOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 backdrop-blur-xs p-4 pt-12">
          <div className="w-full max-w-[408px] bg-white rounded-2xl border border-[#E7E1D8] p-4 space-y-3 shadow-xl animate-sheet-up">
            <div className="flex items-center justify-between">
              <span className="text-[14px] font-bold text-[#18181B]">PAGEWORK 상품 검색</span>
              <button
                type="button"
                onClick={() => setSearchModalOpen(false)}
                aria-label="검색 닫기"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center text-[#52525B]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSearchSubmit} className="flex gap-2">
              <input
                type="text"
                autoFocus
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="노트, 젤펜, 파우치, 데스크 디지털기기 검색"
                className="flex-1 min-h-[44px] px-3.5 rounded-xl bg-[#FAF7F2] border border-[#E7E1D8] text-[13px] text-[#18181B] focus:outline-none focus:border-[#6D28D9]"
              />
              <button
                type="submit"
                className="min-h-[44px] px-4 rounded-xl bg-[#6D28D9] text-white text-[13px] font-bold shrink-0"
              >
                검색
              </button>
            </form>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {['120g 노트', '브라스 젤펜', '펠트 트레이', '디지털 타이머'].map((kw) => (
                <button
                  key={kw}
                  type="button"
                  onClick={() => {
                    setSearchModalOpen(false);
                    navigateToFeed('전체', kw);
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-[#FAF7F2] border border-[#E7E1D8] text-[12px] text-[#52525B] hover:text-[#6D28D9]"
                >
                  {kw}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 알림 드로어 */}
      {notifOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-[440px] bg-[#FAF7F2] rounded-t-3xl sm:rounded-3xl border border-[#E7E1D8] overflow-hidden animate-sheet-up">
            <div className="flex items-center justify-between px-4 py-3.5 bg-white border-b border-[#E7E1D8]">
              <h3 className="text-[15px] font-bold text-[#18181B]">알림 센터</h3>
              <button
                type="button"
                onClick={() => setNotifOpen(false)}
                aria-label="알림 닫기"
                className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center text-[#52525B]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 space-y-2.5 max-h-[60vh] overflow-y-auto">
              {notifications.map((n) => (
                <div
                  key={n.id}
                  className="p-3.5 rounded-2xl bg-white border border-[#E7E1D8] space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13px] font-bold text-[#18181B]">{n.title}</span>
                    <span className="text-[11px] text-[#71717A] shrink-0">{n.timeAgo}</span>
                  </div>
                  <p className="text-[12px] text-[#52525B] leading-relaxed">{n.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
