import React, { useMemo, useState } from 'react';
import {
  ChevronDown,
  Heart,
  Plus,
  Search,
  ShoppingBag,
  Star,
  X,
} from 'lucide-react';
import { usePagework } from '../store/usePageworkStore';
import { FeedCategory, SortOption } from '../types/pagework';
import { ProductImage } from './ProductImage';

const FEED_CATEGORIES: FeedCategory[] = [
  '전체',
  '문구·노트',
  '필기구',
  '문구 세트',
  '생활잡화',
  '디지털 기기',
];

const SORT_OPTIONS: SortOption[] = [
  '인기순',
  '낮은 가격순',
  '높은 가격순',
  '평점순',
];

export function FeedView() {
  const {
    products,
    cart,
    wishlistIds,
    feedCategory,
    setFeedCategory,
    feedSearch,
    setFeedSearch,
    setActiveTab,
    openProductDetail,
    toggleWishlist,
    addToCart,
  } = usePagework();

  const [sortBy, setSortBy] = useState<SortOption>('인기순');
  const [sortOpen, setSortOpen] = useState(false);

  const totalCartCount = cart.reduce((sum, c) => sum + c.quantity, 0);

  const filteredProducts = useMemo(() => {
    const query = feedSearch.trim().toLowerCase();
    const list = products.filter((p) => {
      const catMatch =
        feedCategory === '전체' || p.feedCategory === feedCategory;
      if (!catMatch) return false;
      if (!query) return true;
      return (
        p.name.toLowerCase().includes(query) ||
        p.subtitle.toLowerCase().includes(query) ||
        p.feedCategory.toLowerCase().includes(query) ||
        p.quickCategory.toLowerCase().includes(query)
      );
    });

    const sorted = [...list];
    if (sortBy === '낮은 가격순') {
      sorted.sort((a, b) => a.memberPrice - b.memberPrice);
    } else if (sortBy === '높은 가격순') {
      sorted.sort((a, b) => b.memberPrice - a.memberPrice);
    } else if (sortBy === '평점순') {
      sorted.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
    } else {
      sorted.sort((a, b) => b.reviewCount - a.reviewCount);
    }
    return sorted;
  }, [products, feedCategory, feedSearch, sortBy]);

  return (
    <div className="pb-24">
      {/* 상단 마켓플레이스 헤더 */}
      <header className="sticky top-0 z-20 h-13 px-4 bg-[#FAF7F2]/95 backdrop-blur-md border-b border-[#E7E1D8] flex items-center justify-between">
        <h1 className="text-[17px] font-bold text-[#18181B]">마켓플레이스</h1>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              const input = document.getElementById('feed-search-input');
              input?.focus();
            }}
            aria-label="검색창 포커스"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[#18181B] hover:text-[#6D28D9]"
          >
            <Search className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('cart')}
            aria-label="장바구니 이동"
            className="relative min-h-[44px] min-w-[44px] flex items-center justify-center text-[#18181B] hover:text-[#6D28D9]"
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

      <div className="px-4 pt-3 space-y-3.5">
        {/* 실시간 검색창 */}
        <div className="relative">
          <Search className="w-4 h-4 text-[#71717A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="feed-search-input"
            type="text"
            value={feedSearch}
            onChange={(e) => setFeedSearch(e.target.value)}
            placeholder="노트, 젤펜, 파우치, 데스크 디지털기기 검색"
            className="w-full min-h-[44px] pl-10 pr-10 rounded-xl bg-white border border-[#E7E1D8] text-[13px] text-[#18181B] placeholder:text-[#71717A] focus:outline-none focus:border-[#6D28D9]"
          />
          {feedSearch && (
            <button
              type="button"
              onClick={() => setFeedSearch('')}
              aria-label="검색어 지우기"
              className="absolute right-1 top-1/2 -translate-y-1/2 min-h-[40px] min-w-[40px] flex items-center justify-center text-[#71717A]"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* 카테고리 필터 칩 */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {FEED_CATEGORIES.map((cat) => {
            const active = feedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setFeedCategory(cat)}
                className={`min-h-[36px] px-3.5 py-1.5 rounded-xl text-[12px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-[#6D28D9] text-white'
                    : 'bg-white border border-[#E7E1D8] text-[#52525B] hover:text-[#18181B]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* 총 상품 카운트 & 정렬 드롭다운 */}
        <div className="flex items-center justify-between pt-0.5">
          <p className="text-[12px] font-medium text-[#52525B] tabular-nums">
            총 <span className="font-bold text-[#18181B]">{filteredProducts.length}</span>개 자체 제작 상품
          </p>
          <div className="relative">
            <button
              type="button"
              onClick={() => setSortOpen((v) => !v)}
              className="min-h-[36px] px-2.5 py-1 rounded-lg bg-white border border-[#E7E1D8] text-[12px] font-semibold text-[#18181B] inline-flex items-center gap-1 whitespace-nowrap"
            >
              {sortBy}
              <ChevronDown className="w-3.5 h-3.5 text-[#52525B]" />
            </button>
            {sortOpen && (
              <div className="absolute right-0 mt-1 w-32 rounded-xl bg-white border border-[#E7E1D8] shadow-lg z-30 py-1 overflow-hidden">
                {SORT_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      setSortBy(opt);
                      setSortOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 text-[12px] transition-colors ${
                      sortBy === opt
                        ? 'bg-[#F5F0FA] text-[#6D28D9] font-bold'
                        : 'text-[#18181B] hover:bg-[#FAF7F2]'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* 2열 상품 그리드 */}
        {filteredProducts.length === 0 ? (
          <div className="py-16 text-center rounded-2xl bg-white border border-[#E7E1D8] space-y-2">
            <p className="text-[14px] font-bold text-[#18181B]">
              검색 조건에 맞는 상품이 없어요
            </p>
            <p className="text-[12px] text-[#71717A]">
              다른 검색어나 카테고리를 선택해 보세요
            </p>
            <button
              type="button"
              onClick={() => {
                setFeedCategory('전체');
                setFeedSearch('');
              }}
              className="mt-2 px-4 py-2 rounded-xl bg-[#6D28D9] text-white text-[12px] font-semibold"
            >
              전체 상품 보기
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {filteredProducts.map((product) => {
              const isWished = wishlistIds.includes(product.id);
              const discountPct = Math.round(
                ((product.originalPrice - product.memberPrice) /
                  product.originalPrice) *
                  100
              );

              return (
                <article
                  key={product.id}
                  onClick={() => openProductDetail(product.id)}
                  className="cursor-pointer rounded-2xl bg-white border border-[#E7E1D8] overflow-hidden flex flex-col transition-transform active:scale-[0.99]"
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
                      className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white/90 backdrop-blur-xs flex items-center justify-center shadow-xs"
                    >
                      <Heart
                        className={`w-4 h-4 ${
                          isWished
                            ? 'fill-[#7C3AED] text-[#7C3AED]'
                            : 'text-[#52525B]'
                        }`}
                      />
                    </button>
                  </div>

                  <div className="p-3 flex-1 flex flex-col justify-between gap-2">
                    <div>
                      <span
                        className={`inline-block text-[10px] font-bold px-1.5 py-0.5 rounded mb-1 ${
                          product.isBestSet
                            ? 'bg-[#CCFBF1] text-[#0F766E]'
                            : 'bg-[#F5F0FA] text-[#6D28D9]'
                        }`}
                      >
                        {product.badge}
                      </span>
                      <h3 className="text-[13px] font-bold text-[#18181B] leading-snug line-clamp-2">
                        {product.name}
                      </h3>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-end justify-between gap-1">
                        <div>
                          <div className="text-[11px] text-[#71717A] line-through tabular-nums">
                            {product.originalPrice.toLocaleString()}원
                          </div>
                          <div className="flex items-center gap-1">
                            <span className="text-[13px] font-extrabold text-[#7C3AED] tabular-nums">
                              {discountPct}%
                            </span>
                            <span className="text-[14px] font-extrabold text-[#18181B] tabular-nums">
                              {product.memberPrice.toLocaleString()}원
                            </span>
                          </div>
                        </div>
                        <button
                          type="button"
                          aria-label={`${product.name} 장바구니 담기`}
                          onClick={(e) => {
                            e.stopPropagation();
                            void addToCart(product.id);
                          }}
                          className="w-8 h-8 rounded-xl bg-[#6D28D9] text-white flex items-center justify-center hover:bg-[#5B21B6] active:scale-95 transition-all shrink-0"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex items-center gap-1 text-[11px] text-[#52525B] tabular-nums">
                        <Star className="w-3 h-3 fill-[#F59E0B] text-[#F59E0B]" />
                        <span className="font-semibold text-[#18181B]">
                          {product.rating.toFixed(1)}
                        </span>
                        <span className="text-[#71717A]">
                          ({product.reviewCount})
                        </span>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
