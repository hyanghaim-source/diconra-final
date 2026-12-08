import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  Minus,
  Plus,
  RotateCcw,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  X,
} from 'lucide-react';
import { usePagework } from '../store/usePageworkStore';
import { ReviewCategoryTag } from '../types/pagework';
import { CameraCaptureModal } from './CameraCaptureModal';
import { ProductImage } from './ProductImage';

type ReviewFilter = '전체' | ReviewCategoryTag;

export function ProductDetailView() {
  const {
    selectedProductId,
    closeProductDetail,
    products,
    cart,
    wishlistIds,
    reviews,
    setActiveTab,
    toggleWishlist,
    addToCart,
    openCheckout,
    openReviewComposer,
    addProductPhoto,
    showToast,
  } = usePagework();

  const product = products.find((p) => p.id === selectedProductId);
  const [slideIdx, setSlideIdx] = useState(0);
  const [reviewFilter, setReviewFilter] = useState<ReviewFilter>('전체');
  const [optionSheetMode, setOptionSheetMode] = useState<'cart' | 'buy' | null>(
    null
  );
  const [selectedOption, setSelectedOption] = useState<string>('');
  const [qty, setQty] = useState(1);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  const reviewsRef = useRef<HTMLElement | null>(null);

  const productReviews = useMemo(() => {
    if (!product) return [];
    const base = reviews.filter((r) => r.productId === product.id);
    if (reviewFilter === '전체') return base;
    return base.filter((r) => r.categoryTag === reviewFilter);
  }, [reviews, product, reviewFilter]);

  const photoGalleryFromReviews = useMemo(() => {
    if (!product) return [];
    return reviews
      .filter((r) => r.productId === product.id)
      .flatMap((r) => r.photoUrls);
  }, [reviews, product]);

  if (!product) return null;

  const slides =
    product.galleryUrls.length > 0 ? product.galleryUrls : [product.imageUrl];
  const safeSlideIdx = Math.min(slideIdx, slides.length - 1);
  const isWished = wishlistIds.includes(product.id);
  const totalCartCount = cart.reduce((sum, c) => sum + c.quantity, 0);
  const discountPct = Math.round(
    ((product.originalPrice - product.memberPrice) / product.originalPrice) *
      100
  );

  const companionProducts = product.companionIds
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/?product=${product.id}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast('상품 링크가 클립보드에 복사되었어요');
    } catch {
      showToast('상품 링크가 복사되었어요');
    }
  };

  const openOptionSheet = (mode: 'cart' | 'buy') => {
    setSelectedOption(product.options[0] || '기본 옵션');
    setQty(1);
    setOptionSheetMode(mode);
  };

  const handleConfirmOptionSheet = async () => {
    const chosen = selectedOption || product.options[0] || '기본 옵션';
    if (optionSheetMode === 'cart') {
      await addToCart(product.id, chosen, qty);
      setOptionSheetMode(null);
    } else if (optionSheetMode === 'buy') {
      setOptionSheetMode(null);
      openCheckout({
        items: [{ productId: product.id, optionName: chosen, quantity: qty }],
        fromCart: false,
      });
    }
  };

  return (
    <div className="pb-28 bg-[#FAF7F2] min-h-screen">
      {/* 상단 바 */}
      <header className="sticky top-0 z-30 h-13 px-2 bg-[#FAF7F2]/95 backdrop-blur-md border-b border-[#E7E1D8] flex items-center justify-between">
        <button
          type="button"
          onClick={closeProductDetail}
          aria-label="뒤로가기"
          className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[#18181B]"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <span className="text-[14px] font-bold text-[#18181B] truncate px-2">
          {product.name}
        </span>
        <div className="flex items-center">
          <button
            type="button"
            onClick={handleShare}
            aria-label="공유하기"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[#18181B]"
          >
            <Share2 className="w-4.5 h-4.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              closeProductDetail();
              setActiveTab('cart');
            }}
            aria-label="장바구니"
            className="relative min-h-[44px] min-w-[44px] flex items-center justify-center text-[#18181B]"
          >
            <ShoppingBag className="w-5 h-5" />
            {totalCartCount > 0 && (
              <span className="absolute top-1.5 right-1.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#6D28D9] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                {totalCartCount}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* 이미지 슬라이더 */}
      <div className="relative aspect-[4/3] bg-[#F3EEE6] overflow-hidden">
        <ProductImage
          src={slides[safeSlideIdx]}
          alt={`${product.name} 이미지 ${safeSlideIdx + 1}`}
        />

        {slides.length > 1 && (
          <>
            <button
              type="button"
              aria-label="이전 사진"
              onClick={() =>
                setSlideIdx((prev) => (prev - 1 + slides.length) % slides.length)
              }
              className="absolute left-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/35 text-white flex items-center justify-center backdrop-blur-xs"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label="다음 사진"
              onClick={() => setSlideIdx((prev) => (prev + 1) % slides.length)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/35 text-white flex items-center justify-center backdrop-blur-xs"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </>
        )}

        {/* 카메라 촬영·사진 등록 버튼 */}
        <button
          type="button"
          onClick={() => setCameraOpen(true)}
          className="absolute bottom-3 left-3 min-h-[34px] px-3 py-1.5 rounded-full bg-white/90 backdrop-blur-xs text-[#18181B] text-[11px] font-bold inline-flex items-center gap-1.5 shadow-sm hover:bg-white"
        >
          <Camera className="w-3.5 h-3.5 text-[#6D28D9]" />
          실사용 사진 등록
        </button>

        {/* 1/5 인디케이터 */}
        <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-black/60 text-white text-[11px] font-semibold tabular-nums">
          {safeSlideIdx + 1}/{slides.length}
        </div>
      </div>

      {/* 핵심 상품 정보 */}
      <div className="px-4 pt-4 space-y-4">
        <section className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-[#DC2626]">
              {product.stockAlert}
            </span>
            <span className="px-2 py-0.5 rounded bg-[#F5F0FA] text-[#6D28D9] text-[11px] font-bold">
              {product.badge}
            </span>
          </div>

          <h1 className="text-[19px] font-extrabold text-[#18181B] leading-snug">
            {product.name}
          </h1>
          <p className="text-[13px] text-[#52525B]">{product.subtitle}</p>

          {/* 평점 & 리뷰 수 (클릭 시 리뷰 섹션 스크롤) */}
          <button
            type="button"
            onClick={() =>
              reviewsRef.current?.scrollIntoView({ behavior: 'smooth' })
            }
            className="inline-flex items-center gap-1.5 text-[13px] text-[#18181B] py-1"
          >
            <Star className="w-4 h-4 fill-[#F59E0B] text-[#F59E0B]" />
            <span className="font-bold tabular-nums">
              {product.rating.toFixed(1)}
            </span>
            <span className="text-[#6D28D9] underline underline-offset-2 font-semibold tabular-nums">
              리뷰 {product.reviewCount}개 보기
            </span>
          </button>

          {/* 가격 */}
          <div className="pt-2 border-t border-[#E7E1D8] flex items-baseline justify-between">
            <div>
              <div className="text-[12px] text-[#71717A] line-through tabular-nums">
                일반가 {product.originalPrice.toLocaleString()}원
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-[20px] font-extrabold text-[#7C3AED] tabular-nums">
                  {discountPct}%
                </span>
                <span className="text-[22px] font-extrabold text-[#18181B] tabular-nums">
                  {product.memberPrice.toLocaleString()}원
                </span>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-[#CCFBF1] text-[#0F766E] text-[11px] font-bold">
              회원 특가 적용
            </span>
          </div>
        </section>

        {/* 3대 특징 바 */}
        <section className="grid grid-cols-3 gap-2 p-3 rounded-2xl bg-white border border-[#E7E1D8] text-center">
          <div className="space-y-1">
            <ShieldCheck className="w-4 h-4 text-[#6D28D9] mx-auto" />
            <div className="text-[11px] font-bold text-[#18181B] leading-tight">
              120g 만년필
              <br />
              뒷비침 ZERO
            </div>
          </div>
          <div className="space-y-1 border-x border-[#E7E1D8] px-1">
            <Truck className="w-4 h-4 text-[#6D28D9] mx-auto" />
            <div className="text-[11px] font-bold text-[#18181B] leading-tight">
              오후 2시 전
              <br />
              당일 출고
            </div>
          </div>
          <div className="space-y-1">
            <RotateCcw className="w-4 h-4 text-[#6D28D9] mx-auto" />
            <div className="text-[11px] font-bold text-[#18181B] leading-tight">
              7일 무료
              <br />
              반품 보장
            </div>
          </div>
        </section>

        {/* 상세 스펙 */}
        <section className="p-4 rounded-2xl bg-white border border-[#E7E1D8] space-y-2.5">
          <h2 className="text-[14px] font-bold text-[#18181B]">스튜디오 노트 스펙</h2>
          <p className="text-[13px] text-[#52525B] leading-relaxed">
            {product.description}
          </p>
          <ul className="space-y-1 pt-1">
            {product.specs.map((spec) => (
              <li
                key={spec}
                className="text-[12px] text-[#18181B] flex items-center gap-2"
              >
                <Check className="w-3.5 h-3.5 text-[#6D28D9] shrink-0" />
                <span>{spec}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* 함께 쓰면 좋은 데스크 조합 */}
        {companionProducts.length > 0 && (
          <section className="space-y-2.5">
            <h2 className="text-[15px] font-bold text-[#18181B]">
              함께 쓰면 좋은 데스크 조합
            </h2>
            <div className="space-y-2">
              {companionProducts.map((comp) => (
                <div
                  key={comp.id}
                  className="p-3 rounded-2xl bg-white border border-[#E7E1D8] flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-14 h-14 rounded-xl overflow-hidden bg-[#F3EEE6] shrink-0">
                      <ProductImage src={comp.imageUrl} alt={comp.name} />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[13px] font-bold text-[#18181B] truncate">
                        {comp.name}
                      </div>
                      <div className="text-[12px] font-extrabold text-[#6D28D9] tabular-nums">
                        {comp.memberPrice.toLocaleString()}원
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => void addToCart(comp.id)}
                    className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#F5F0FA] text-[#6D28D9] text-[12px] font-bold inline-flex items-center gap-1 hover:bg-[#6D28D9] hover:text-white transition-colors whitespace-nowrap shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" /> 세트 추가
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 고객 리뷰 섹션 */}
        <section
          ref={reviewsRef}
          className="pt-2 space-y-3 border-t border-[#E7E1D8]"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-bold text-[#18181B]">
              고객 리뷰{' '}
              <span className="text-[#6D28D9] tabular-nums">
                {product.reviewCount}
              </span>
            </h2>
            <button
              type="button"
              onClick={() => openReviewComposer(product.id)}
              className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#6D28D9] text-white text-[12px] font-bold inline-flex items-center gap-1.5 hover:bg-[#5B21B6]"
            >
              <Camera className="w-3.5 h-3.5" />
              포토 리뷰 작성
            </button>
          </div>

          {/* 리뷰 필터 탭 */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {(['전체', '필기용', '다꾸·스케치', '회원 리뷰'] as ReviewFilter[]).map(
              (tab) => {
                const active = reviewFilter === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setReviewFilter(tab)}
                    className={`min-h-[34px] px-3 py-1 rounded-xl text-[12px] font-semibold whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#18181B] text-white'
                        : 'bg-white border border-[#E7E1D8] text-[#52525B]'
                    }`}
                  >
                    {tab}
                  </button>
                );
              }
            )}
          </div>

          {/* 포토 리뷰 썸네일 그리드 */}
          {photoGalleryFromReviews.length > 0 && (
            <div className="grid grid-cols-4 gap-2">
              {photoGalleryFromReviews.slice(0, 8).map((url, idx) => (
                <button
                  key={`${url}-${idx}`}
                  type="button"
                  onClick={() => setLightboxUrl(url)}
                  className="aspect-square rounded-xl overflow-hidden bg-[#F3EEE6] border border-[#E7E1D8]"
                >
                  <ProductImage
                    src={url}
                    alt={`포토 리뷰 ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          {/* 리뷰 목록 */}
          {productReviews.length === 0 ? (
            <div className="p-6 rounded-2xl bg-white border border-[#E7E1D8] text-center space-y-2">
              <p className="text-[13px] font-semibold text-[#52525B]">
                해당 카테고리의 리뷰가 아직 없어요.
              </p>
              <button
                type="button"
                onClick={() => openReviewComposer(product.id)}
                className="text-[12px] font-bold text-[#6D28D9]"
              >
                첫 포토 리뷰 남기기 →
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {productReviews.map((rev) => (
                <article
                  key={rev.id}
                  className="p-3.5 rounded-2xl bg-white border border-[#E7E1D8] space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-[12px]">
                      <span className="font-bold text-[#18181B]">
                        {rev.authorName}
                      </span>
                      <span className="text-[#71717A]">·</span>
                      <span className="text-[#6D28D9] font-medium">
                        {rev.categoryTag}
                      </span>
                    </div>
                    <span className="text-[11px] text-[#71717A] tabular-nums">
                      {rev.createdAt}
                    </span>
                  </div>

                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${
                          i < rev.rating
                            ? 'fill-[#F59E0B] text-[#F59E0B]'
                            : 'text-[#D4CFC7]'
                        }`}
                      />
                    ))}
                  </div>

                  <p className="text-[13px] text-[#18181B] leading-relaxed">
                    {rev.content}
                  </p>

                  {rev.photoUrls.length > 0 && (
                    <div className="flex items-center gap-2 pt-1 overflow-x-auto no-scrollbar">
                      {rev.photoUrls.map((url, idx) => (
                        <button
                          key={`${url}-${idx}`}
                          type="button"
                          onClick={() => setLightboxUrl(url)}
                          className="w-16 h-16 rounded-xl overflow-hidden border border-[#E7E1D8] shrink-0"
                        >
                          <ProductImage src={url} alt="리뷰 첨부 사진" />
                        </button>
                      ))}
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* 하단 고정 액션 바 */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[440px] z-40 bg-white/95 backdrop-blur-md border-t border-[#E7E1D8] px-4 py-3 flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => void toggleWishlist(product.id)}
          aria-label={isWished ? '찜 해제' : '찜하기'}
          className="min-h-[46px] min-w-[46px] rounded-xl border border-[#E7E1D8] bg-[#FAF7F2] flex items-center justify-center shrink-0"
        >
          <Heart
            className={`w-5 h-5 ${
              isWished ? 'fill-[#7C3AED] text-[#7C3AED]' : 'text-[#52525B]'
            }`}
          />
        </button>
        <button
          type="button"
          onClick={() => openOptionSheet('cart')}
          className="flex-1 min-h-[46px] rounded-xl border border-[#6D28D9] bg-[#F5F0FA] text-[#6D28D9] text-[13px] font-bold hover:bg-[#EDE4FA] transition-colors whitespace-nowrap"
        >
          장바구니 담기
        </button>
        <button
          type="button"
          onClick={() => openOptionSheet('buy')}
          className="flex-1 min-h-[46px] rounded-xl bg-[#6D28D9] text-white text-[13px] font-bold hover:bg-[#5B21B6] transition-colors whitespace-nowrap"
        >
          바로 구매하기
        </button>
      </div>

      {/* 옵션 선택 바텀 시트 */}
      {optionSheetMode && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-[440px] bg-white rounded-t-3xl border-t border-[#E7E1D8] p-4 space-y-4 animate-sheet-up">
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-bold text-[#18181B]">
                옵션 및 수량 선택
              </h3>
              <button
                type="button"
                onClick={() => setOptionSheetMode(null)}
                aria-label="옵션 닫기"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center text-[#52525B]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2">
              {product.options.map((opt) => {
                const active = selectedOption === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setSelectedOption(opt)}
                    className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border text-left text-[13px] font-semibold flex items-center justify-between transition-colors ${
                      active
                        ? 'border-[#6D28D9] bg-[#F5F0FA] text-[#6D28D9]'
                        : 'border-[#E7E1D8] bg-[#FAF7F2] text-[#18181B]'
                    }`}
                  >
                    <span>{opt}</span>
                    {active && <Check className="w-4 h-4" />}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-[#FAF7F2] border border-[#E7E1D8]">
              <span className="text-[13px] font-semibold text-[#18181B]">수량</span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="수량 감소"
                  className="w-8 h-8 rounded-lg bg-white border border-[#E7E1D8] flex items-center justify-center"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="text-[14px] font-bold tabular-nums w-6 text-center">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((q) => q + 1)}
                  aria-label="수량 증가"
                  className="w-8 h-8 rounded-lg bg-white border border-[#E7E1D8] flex items-center justify-center"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <span className="text-[13px] text-[#52525B]">총 상품 금액</span>
              <span className="text-[18px] font-extrabold text-[#18181B] tabular-nums">
                {(product.memberPrice * qty).toLocaleString()}원
              </span>
            </div>

            <button
              type="button"
              onClick={handleConfirmOptionSheet}
              className="w-full min-h-[48px] rounded-xl bg-[#6D28D9] text-white text-[14px] font-bold hover:bg-[#5B21B6]"
            >
              {optionSheetMode === 'cart' ? '장바구니에 담기' : '바로 결제 진행하기'}
            </button>
          </div>
        </div>
      )}

      {/* 실사용 사진 등록용 카메라 모달 */}
      <CameraCaptureModal
        isOpen={cameraOpen}
        onClose={() => setCameraOpen(false)}
        folder="products"
        title="상품 실사용 사진 등록"
        onUploaded={(url) => {
          void addProductPhoto(product.id, url);
          setSlideIdx(0);
        }}
      />

      {/* 포토 리뷰 확대 모달 */}
      {lightboxUrl && (
        <div
          onClick={() => setLightboxUrl(null)}
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
        >
          <button
            type="button"
            onClick={() => setLightboxUrl(null)}
            aria-label="이미지 닫기"
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/15 text-white flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={lightboxUrl}
            alt="리뷰 사진 확대"
            className="max-w-full max-h-[82vh] rounded-2xl object-contain"
          />
        </div>
      )}
    </div>
  );
}
