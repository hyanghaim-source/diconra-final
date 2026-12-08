import React, { useMemo, useState } from 'react';
import {
  Camera,
  Check,
  ChevronRight,
  Copy,
  Database,
  PenSquare,
  RotateCcw,
  Settings,
  ShieldCheck,
  Star,
  Ticket,
  User,
  X,
} from 'lucide-react';
import { SUPABASE_SQL_GUIDE } from '../lib/supabase';
import { usePagework } from '../store/usePageworkStore';
import { CameraCaptureModal } from './CameraCaptureModal';
import { ProductImage } from './ProductImage';

export function MyPageView() {
  const {
    profile,
    reviews,
    orders,
    coupons,
    supabaseConnected,
    supabaseConfig,
    updateSupabaseConnection,
    updateProfile,
    openReviewComposer,
    openProductDetail,
    addToCart,
    showToast,
    resetDemoData,
  } = usePagework();

  const [orderPeriod, setOrderPeriod] = useState<'3months' | 'all'>('3months');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [couponsOpen, setCouponsOpen] = useState(false);
  const [allReviewsOpen, setAllReviewsOpen] = useState(false);
  const [avatarCameraOpen, setAvatarCameraOpen] = useState(false);
  const [showSqlGuide, setShowSqlGuide] = useState(false);

  const [nickInput, setNickInput] = useState(profile.nickname);
  const [sbUrl, setSbUrl] = useState(supabaseConfig.url);
  const [sbKey, setSbKey] = useState(supabaseConfig.anonKey);

  const myReviews = useMemo(
    () => reviews.filter((r) => r.isMine || r.authorName === profile.nickname),
    [reviews, profile.nickname]
  );

  const latestReview = myReviews[0];

  const filteredOrders = useMemo(() => {
    if (orderPeriod === 'all') return orders;
    const cutoff = new Date();
    cutoff.setMonth(cutoff.getMonth() - 3);
    const cutoffIso = cutoff.toISOString().slice(0, 10);
    return orders.filter((o) => o.createdAt >= cutoffIso);
  }, [orders, orderPeriod]);

  const tierPct = Math.min(
    100,
    Math.round((profile.totalSpentForTier / profile.nextTierGoal) * 100)
  );
  const remainingForNextTier = Math.max(
    0,
    profile.nextTierGoal - profile.totalSpentForTier
  );

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfile({ nickname: nickInput.trim() || profile.nickname });
    await updateSupabaseConnection({ url: sbUrl, anonKey: sbKey });
    setSettingsOpen(false);
  };

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(SUPABASE_SQL_GUIDE);
      showToast('Supabase SQL 스키마가 복사되었어요');
    } catch {
      showToast('SQL 스키마를 확인해주세요');
    }
  };

  return (
    <div className="pb-24">
      {/* 상단 헤더 */}
      <header className="sticky top-0 z-20 h-13 px-4 bg-[#FAF7F2]/95 backdrop-blur-md border-b border-[#E7E1D8] flex items-center justify-between">
        <h1 className="text-[17px] font-bold text-[#18181B]">마이페이지</h1>
        <button
          type="button"
          onClick={() => {
            setNickInput(profile.nickname);
            setSbUrl(supabaseConfig.url);
            setSbKey(supabaseConfig.anonKey);
            setSettingsOpen(true);
          }}
          aria-label="프로필 및 연동 설정"
          className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center text-[#18181B] hover:text-[#6D28D9]"
        >
          <Settings className="w-5 h-5" />
        </button>
      </header>

      <div className="px-4 pt-4 space-y-4">
        {/* 회원 카드 */}
        <section className="p-4 rounded-2xl bg-white border border-[#E7E1D8] space-y-3.5">
          <div className="flex items-center gap-3.5">
            <div className="relative shrink-0">
              <div className="w-15 h-15 rounded-full overflow-hidden bg-[#F5F0FA] border border-[#E4D8F5] flex items-center justify-center text-[#6D28D9]">
                {profile.avatarUrl ? (
                  <img
                    src={profile.avatarUrl}
                    alt={`${profile.nickname} 프로필`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User className="w-7 h-7" />
                )}
              </div>
              <button
                type="button"
                onClick={() => setAvatarCameraOpen(true)}
                aria-label="프로필 사진 촬영 및 변경"
                className="absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full bg-[#6D28D9] text-white flex items-center justify-center border-2 border-white shadow-xs"
              >
                <Camera className="w-3 h-3" />
              </button>
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <h2 className="text-[17px] font-extrabold text-[#18181B] truncate">
                  {profile.nickname}
                </h2>
              </div>
              <div className="mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#CCFBF1] text-[#0F766E] text-[11px] font-bold">
                <ShieldCheck className="w-3 h-3" />
                <span>
                  {profile.tier} ·{' '}
                  {profile.memberVerified ? '회원 인증 완료' : '미인증'}
                </span>
              </div>
            </div>
          </div>

          {/* 등급 혜택 진행 바 */}
          <div className="p-3 rounded-xl bg-[#FAF7F2] border border-[#E7E1D8] space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold text-[#18181B]">
                STUDIO BLACK 승급까지
              </span>
              <span className="font-bold text-[#6D28D9] tabular-nums">
                {remainingForNextTier === 0
                  ? '목표 금액 달성!'
                  : `${remainingForNextTier.toLocaleString()}원 남음`}
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-[#E7E1D8] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#6D28D9] transition-all duration-300"
                style={{ width: `${tierPct}%` }}
              />
            </div>
            <div className="text-[11px] text-[#71717A] tabular-nums">
              누적 회원 절약 혜택 {profile.totalSavedAmount.toLocaleString()}원
            </div>
          </div>
        </section>

        {/* 요약 지표 3칸 */}
        <section className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => setCouponsOpen(true)}
            className="p-3 rounded-2xl bg-white border border-[#E7E1D8] text-center space-y-0.5 hover:border-[#6D28D9] transition-colors"
          >
            <div className="text-[11px] font-medium text-[#71717A]">
              보유 쿠폰
            </div>
            <div className="text-[16px] font-extrabold text-[#6D28D9] tabular-nums">
              {coupons.length}장
            </div>
          </button>

          <button
            type="button"
            onClick={() => setAllReviewsOpen(true)}
            className="p-3 rounded-2xl bg-white border border-[#E7E1D8] text-center space-y-0.5 hover:border-[#6D28D9] transition-colors"
          >
            <div className="text-[11px] font-medium text-[#71717A]">
              작성한 리뷰
            </div>
            <div className="text-[16px] font-extrabold text-[#18181B] tabular-nums">
              {myReviews.length}건
            </div>
          </button>

          <div className="p-3 rounded-2xl bg-white border border-[#E7E1D8] text-center space-y-0.5">
            <div className="text-[11px] font-medium text-[#71717A]">적립금</div>
            <div className="text-[16px] font-extrabold text-[#18181B] tabular-nums">
              {profile.points.toLocaleString()}P
            </div>
          </div>
        </section>

        {/* 작성한 리뷰 카드 */}
        <section className="p-4 rounded-2xl bg-white border border-[#E7E1D8] space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-[15px] font-bold text-[#18181B]">작성한 리뷰</h3>
            <button
              type="button"
              onClick={() => setAllReviewsOpen(true)}
              className="text-[12px] font-semibold text-[#6D28D9] inline-flex items-center gap-0.5"
            >
              전체보기 <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {latestReview ? (
            <div className="p-3 rounded-xl bg-[#FAF7F2] border border-[#E7E1D8] flex items-start gap-3">
              {latestReview.photoUrls[0] && (
                <div className="w-15 h-15 rounded-xl overflow-hidden bg-[#F3EEE6] shrink-0">
                  <ProductImage
                    src={latestReview.photoUrls[0]}
                    alt={latestReview.productName}
                  />
                </div>
              )}
              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[12px] font-bold text-[#18181B] truncate">
                    {latestReview.productName}
                  </span>
                  <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-[#18181B] tabular-nums shrink-0">
                    <Star className="w-3 h-3 fill-[#F59E0B] text-[#F59E0B]" />
                    {latestReview.rating.toFixed(1)}
                  </span>
                </div>
                <p className="text-[12px] text-[#52525B] line-clamp-2 leading-relaxed">
                  {latestReview.content}
                </p>
              </div>
            </div>
          ) : (
            <p className="text-[12px] text-[#71717A]">작성한 리뷰가 없습니다.</p>
          )}
        </section>

        {/* 최근 구매내역 */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-[15px] font-bold text-[#18181B]">
              최근 구매내역
            </h3>
            <div className="flex items-center gap-1 bg-white border border-[#E7E1D8] rounded-xl p-0.5">
              <button
                type="button"
                onClick={() => setOrderPeriod('3months')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                  orderPeriod === '3months'
                    ? 'bg-[#6D28D9] text-white'
                    : 'text-[#52525B]'
                }`}
              >
                최근 3개월
              </button>
              <button
                type="button"
                onClick={() => setOrderPeriod('all')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                  orderPeriod === 'all'
                    ? 'bg-[#6D28D9] text-white'
                    : 'text-[#52525B]'
                }`}
              >
                전체 기간
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {filteredOrders.map((order) => (
              <article
                key={order.id}
                className="p-3.5 rounded-2xl bg-white border border-[#E7E1D8] space-y-3"
              >
                <div className="flex items-center justify-between text-[12px] pb-2 border-b border-[#E7E1D8]">
                  <span className="font-semibold text-[#52525B] tabular-nums">
                    {order.createdAt} · {order.orderNumber}
                  </span>
                  <span
                    className={`font-bold ${
                      order.status === '구매확정'
                        ? 'text-[#0F766E]'
                        : 'text-[#6D28D9]'
                    }`}
                  >
                    {order.status}
                  </span>
                </div>

                <div className="space-y-3">
                  {order.items.map((item, idx) => (
                    <div
                      key={`${order.id}-${item.productId}-${idx}`}
                      className="space-y-2"
                    >
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => openProductDetail(item.productId)}
                          className="w-14 h-14 rounded-xl overflow-hidden bg-[#F3EEE6] shrink-0"
                        >
                          <ProductImage
                            src={item.imageUrl}
                            alt={item.productName}
                          />
                        </button>
                        <div className="flex-1 min-w-0">
                          <button
                            type="button"
                            onClick={() => openProductDetail(item.productId)}
                            className="text-left block w-full"
                          >
                            <div className="text-[13px] font-bold text-[#18181B] truncate">
                              {item.productName}
                            </div>
                          </button>
                          <div className="text-[11px] text-[#71717A] tabular-nums">
                            {item.optionName} · {item.quantity}개 ·{' '}
                            {(item.unitPrice * item.quantity).toLocaleString()}원
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        {item.reviewed ? (
                          <button
                            type="button"
                            onClick={() => openProductDetail(item.productId)}
                            className="min-h-[38px] rounded-xl border border-[#E7E1D8] bg-[#FAF7F2] text-[12px] font-semibold text-[#52525B] flex items-center justify-center gap-1"
                          >
                            <Check className="w-3.5 h-3.5 text-[#0F766E]" />
                            리뷰 보기
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              openReviewComposer(item.productId, order.id)
                            }
                            className="min-h-[38px] rounded-xl bg-[#F5F0FA] border border-[#E4D8F5] text-[12px] font-bold text-[#6D28D9] flex items-center justify-center gap-1 hover:bg-[#EDE4FA]"
                          >
                            <PenSquare className="w-3.5 h-3.5" />
                            리뷰 쓰기
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            void addToCart(
                              item.productId,
                              item.optionName,
                              item.quantity
                            )
                          }
                          className="min-h-[38px] rounded-xl border border-[#E7E1D8] bg-white text-[12px] font-semibold text-[#18181B] hover:bg-[#FAF7F2]"
                        >
                          재구매
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>

      {/* 프로필 & Supabase 연동 설정 모달 */}
      {settingsOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs">
          <div className="w-full max-w-[440px] bg-[#FAF7F2] rounded-t-3xl sm:rounded-3xl border border-[#E7E1D8] shadow-xl overflow-hidden animate-sheet-up max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between px-4 py-3.5 bg-white border-b border-[#E7E1D8]">
              <h3 className="text-[15px] font-bold text-[#18181B]">
                프로필 및 DB 연동 설정
              </h3>
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                aria-label="설정 닫기"
                className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center text-[#52525B]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={handleSaveSettings}
              className="p-4 space-y-4 overflow-y-auto flex-1"
            >
              <div className="p-3.5 rounded-2xl bg-white border border-[#E7E1D8] space-y-3">
                <div className="text-[13px] font-bold text-[#18181B]">
                  프로필 수정
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setAvatarCameraOpen(true)}
                    className="min-h-[40px] px-3 py-2 rounded-xl bg-[#F5F0FA] text-[#6D28D9] text-[12px] font-bold inline-flex items-center gap-1.5"
                  >
                    <Camera className="w-4 h-4" />
                    아바타 사진 촬영/변경
                  </button>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#52525B] mb-1">
                    닉네임
                  </label>
                  <input
                    type="text"
                    value={nickInput}
                    onChange={(e) => setNickInput(e.target.value)}
                    className="w-full min-h-[42px] px-3 rounded-xl bg-[#FAF7F2] border border-[#E7E1D8] text-[13px]"
                  />
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-white border border-[#E7E1D8] space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-[13px] font-bold text-[#18181B]">
                    <Database className="w-4 h-4 text-[#6D28D9]" />
                    Supabase DB &amp; Storage 연동
                  </div>
                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded ${
                      supabaseConnected
                        ? 'bg-[#CCFBF1] text-[#0F766E]'
                        : 'bg-[#F3EEE6] text-[#52525B]'
                    }`}
                  >
                    {supabaseConnected ? '실시간 연결됨' : '로컬 폴백 모드'}
                  </span>
                </div>
                <p className="text-[11px] text-[#71717A] leading-relaxed">
                  VITE_SUPABASE_URL / ANON_KEY 환경변수 또는 아래 입력 시
                  profiles, products, wishlist_items, cart_items, orders,
                  reviews 테이블 및 pagework-media 버킷과 자동 동기화됩니다.
                </p>
                <div className="space-y-2">
                  <input
                    type="url"
                    value={sbUrl}
                    onChange={(e) => setSbUrl(e.target.value)}
                    placeholder="https://your-project.supabase.co"
                    className="w-full min-h-[40px] px-3 rounded-xl bg-[#FAF7F2] border border-[#E7E1D8] text-[12px] font-mono"
                  />
                  <input
                    type="password"
                    value={sbKey}
                    onChange={(e) => setSbKey(e.target.value)}
                    placeholder="Supabase anon public key"
                    className="w-full min-h-[40px] px-3 rounded-xl bg-[#FAF7F2] border border-[#E7E1D8] text-[12px] font-mono"
                  />
                </div>

                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={() => setShowSqlGuide((v) => !v)}
                    className="text-[11px] font-bold text-[#6D28D9]"
                  >
                    {showSqlGuide ? 'SQL 스키마 닫기' : 'SQL 스키마 보기'}
                  </button>
                  <button
                    type="button"
                    onClick={handleCopySql}
                    className="text-[11px] font-semibold text-[#52525B] inline-flex items-center gap-1"
                  >
                    <Copy className="w-3 h-3" /> SQL 복사
                  </button>
                </div>

                {showSqlGuide && (
                  <pre className="p-2.5 rounded-xl bg-[#18181B] text-[#E4E4E7] text-[10px] font-mono overflow-x-auto max-h-40">
                    {SUPABASE_SQL_GUIDE}
                  </pre>
                )}
              </div>

              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    resetDemoData();
                    setSettingsOpen(false);
                  }}
                  className="min-h-[44px] px-3.5 rounded-xl border border-[#E7E1D8] bg-white text-[12px] font-semibold text-[#52525B] inline-flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  데모 초기화
                </button>
                <button
                  type="submit"
                  className="flex-1 min-h-[44px] rounded-xl bg-[#6D28D9] text-white text-[13px] font-bold"
                >
                  저장하기
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 쿠폰함 모달 */}
      {couponsOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-[440px] bg-[#FAF7F2] rounded-t-3xl sm:rounded-3xl border border-[#E7E1D8] overflow-hidden animate-sheet-up">
            <div className="flex items-center justify-between px-4 py-3.5 bg-white border-b border-[#E7E1D8]">
              <h3 className="text-[15px] font-bold text-[#18181B]">
                보유 쿠폰 ({coupons.length}장)
              </h3>
              <button
                type="button"
                onClick={() => setCouponsOpen(false)}
                aria-label="쿠폰 닫기"
                className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center text-[#52525B]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 space-y-2.5 max-h-[60vh] overflow-y-auto">
              {coupons.map((c) => (
                <div
                  key={c.id}
                  className="p-3.5 rounded-2xl bg-white border border-[#E7E1D8] flex items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <span className="inline-block px-2 py-0.5 rounded bg-[#CCFBF1] text-[#0F766E] text-[10px] font-bold">
                      {c.badge}
                    </span>
                    <div className="text-[13px] font-bold text-[#18181B]">
                      {c.title}
                    </div>
                    <div className="text-[11px] text-[#71717A] tabular-nums">
                      {c.minOrderAmount.toLocaleString()}원 이상 주문 시 · ~
                      {c.expiresAt}
                    </div>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-[#F5F0FA] text-[#6D28D9] flex items-center justify-center shrink-0">
                    <Ticket className="w-5 h-5" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 작성한 리뷰 전체보기 모달 */}
      {allReviewsOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-[440px] bg-[#FAF7F2] rounded-t-3xl sm:rounded-3xl border border-[#E7E1D8] overflow-hidden animate-sheet-up max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between px-4 py-3.5 bg-white border-b border-[#E7E1D8] shrink-0">
              <h3 className="text-[15px] font-bold text-[#18181B]">
                내가 작성한 리뷰 ({myReviews.length}건)
              </h3>
              <button
                type="button"
                onClick={() => setAllReviewsOpen(false)}
                aria-label="리뷰 목록 닫기"
                className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center text-[#52525B]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 space-y-2.5 overflow-y-auto">
              {myReviews.map((rev) => (
                <div
                  key={rev.id}
                  className="p-3.5 rounded-2xl bg-white border border-[#E7E1D8] space-y-2"
                >
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="font-bold text-[#18181B]">
                      {rev.productName}
                    </span>
                    <span className="text-[#71717A] tabular-nums">
                      {rev.createdAt}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-[11px] text-[#6D28D9] font-semibold">
                    <Star className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                    <span className="tabular-nums text-[#18181B]">
                      {rev.rating}.0
                    </span>
                    <span>· {rev.categoryTag}</span>
                  </div>
                  <p className="text-[12px] text-[#52525B] leading-relaxed">
                    {rev.content}
                  </p>
                  {rev.photoUrls.length > 0 && (
                    <div className="flex gap-2">
                      {rev.photoUrls.map((u, idx) => (
                        <div
                          key={`${u}-${idx}`}
                          className="w-14 h-14 rounded-xl overflow-hidden border border-[#E7E1D8]"
                        >
                          <ProductImage src={u} alt="내가 등록한 리뷰 사진" />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 아바타 사진 촬영/업로드 모달 */}
      <CameraCaptureModal
        isOpen={avatarCameraOpen}
        onClose={() => setAvatarCameraOpen(false)}
        folder="avatars"
        title="프로필 사진 촬영 및 변경"
        onUploaded={(url) => {
          void updateProfile({ avatarUrl: url });
        }}
      />
    </div>
  );
}
