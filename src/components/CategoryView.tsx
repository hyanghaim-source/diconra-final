import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  ChevronRight,
  Laptop,
  Layers,
  Package,
  PenTool,
  Star,
} from 'lucide-react';
import { usePagework } from '../store/usePageworkStore';
import { FeedCategory, QuickCategory } from '../types/pagework';
import { ProductImage } from './ProductImage';

type PriceRangeKey = 'all' | 'under15k' | '15kto30k' | 'over30k';

const CATEGORY_CARDS: {
  quick: QuickCategory;
  feed: FeedCategory;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
  tint: string;
}[] = [
  {
    quick: '노트·다이어리',
    feed: '문구·노트',
    desc: '120g 만년필용 아카이브 노트 & 위클리 패드',
    icon: BookOpen,
    tint: 'bg-[#F5F0FA] text-[#6D28D9]',
  },
  {
    quick: '필기류·펜',
    feed: '필기구',
    desc: '무광 브라스 0.38mm 젤펜 & 리필 잉크',
    icon: PenTool,
    tint: 'bg-[#FEF3C7] text-[#B45309]',
  },
  {
    quick: '문구 세트',
    feed: '문구 세트',
    desc: '신학기 선물용 시그니처 듀오 & 데스크 풀세트',
    icon: Layers,
    tint: 'bg-[#CCFBF1] text-[#0F766E]',
  },
  {
    quick: '생활잡화',
    feed: '생활잡화',
    desc: '14수 오트밀 캔버스 파우치 & 울 펠트 트레이',
    icon: Package,
    tint: 'bg-[#F3EEE6] text-[#52525B]',
  },
  {
    quick: '디지털 기기',
    feed: '디지털 기기',
    desc: '뽀모도로 집중 타이머 & 색온도 조절 LED 조명',
    icon: Laptop,
    tint: 'bg-[#E0E7FF] text-[#4338CA]',
  },
];

const PRICE_RANGES: { key: PriceRangeKey; label: string }[] = [
  { key: 'all', label: '전체 가격' },
  { key: 'under15k', label: '15,000원 이하' },
  { key: '15kto30k', label: '15,000~30,000원' },
  { key: 'over30k', label: '30,000원 이상' },
];

export function CategoryView() {
  const { products, navigateToFeed, openProductDetail } = usePagework();
  const [selectedQuick, setSelectedQuick] = useState<QuickCategory | '전체'>('전체');
  const [priceRange, setPriceRange] = useState<PriceRangeKey>('all');

  const filtered = useMemo(() => {
    return products.filter((p) => {
      if (selectedQuick !== '전체' && p.quickCategory !== selectedQuick) return false;
      if (priceRange === 'under15k' && p.memberPrice > 15000) return false;
      if (
        priceRange === '15kto30k' &&
        (p.memberPrice <= 15000 || p.memberPrice > 30000)
      )
        return false;
      if (priceRange === 'over30k' && p.memberPrice <= 30000) return false;
      return true;
    });
  }, [products, selectedQuick, priceRange]);

  return (
    <div className="pb-24">
      <header className="sticky top-0 z-20 h-13 px-4 bg-[#FAF7F2]/95 backdrop-blur-md border-b border-[#E7E1D8] flex items-center justify-between">
        <h1 className="text-[17px] font-bold text-[#18181B]">카테고리 탐색</h1>
        <button
          type="button"
          onClick={() => navigateToFeed('전체', '')}
          className="min-h-[40px] px-2 text-[12px] font-semibold text-[#6D28D9] inline-flex items-center gap-0.5 whitespace-nowrap"
        >
          피드 전체보기 <ChevronRight className="w-4 h-4" />
        </button>
      </header>

      <div className="px-4 pt-4 space-y-5">
        {/* 자체 제작 & 베스트 세트 빠른 진입 카드 */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => navigateToFeed('전체', '')}
            className="p-3.5 rounded-2xl bg-[#F5F0FA] border border-[#E4D8F5] text-left space-y-1 hover:border-[#6D28D9] transition-colors"
          >
            <span className="text-[11px] font-bold text-[#6D28D9]">IN-HOUSE</span>
            <div className="text-[14px] font-bold text-[#18181B]">자체 제작 전 품목</div>
            <div className="text-[11px] text-[#52525B] inline-flex items-center gap-1">
              회원 15% 특가 <ArrowRight className="w-3 h-3" />
            </div>
          </button>
          <button
            type="button"
            onClick={() => navigateToFeed('문구 세트', '')}
            className="p-3.5 rounded-2xl bg-[#CCFBF1]/70 border border-[#99F6E4] text-left space-y-1 hover:border-[#0F766E] transition-colors"
          >
            <span className="text-[11px] font-bold text-[#0F766E]">BEST SET</span>
            <div className="text-[14px] font-bold text-[#18181B]">이번 주 베스트 세트</div>
            <div className="text-[11px] text-[#0F766E] inline-flex items-center gap-1">
              세트 추가 할인 <ArrowRight className="w-3 h-3" />
            </div>
          </button>
        </div>

        {/* 5개 문구/데스크 카테고리 */}
        <section className="space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="text-[14px] font-bold text-[#18181B]">
              스튜디오 카테고리
            </h2>
            {selectedQuick !== '전체' && (
              <button
                type="button"
                onClick={() => setSelectedQuick('전체')}
                className="text-[12px] font-semibold text-[#6D28D9]"
              >
                선택 초기화
              </button>
            )}
          </div>
          <div className="space-y-2">
            {CATEGORY_CARDS.map((card) => {
              const Icon = card.icon;
              const isSelected = selectedQuick === card.quick;
              const count = products.filter(
                (p) => p.quickCategory === card.quick
              ).length;
              return (
                <div
                  key={card.quick}
                  className={`rounded-2xl bg-white border transition-colors flex items-center justify-between p-3 ${
                    isSelected ? 'border-[#6D28D9] bg-[#F5F0FA]/50' : 'border-[#E7E1D8]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedQuick((prev) =>
                        prev === card.quick ? '전체' : card.quick
                      )
                    }
                    className="flex-1 flex items-center gap-3 text-left min-h-[44px]"
                  >
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${card.tint}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[14px] font-bold text-[#18181B]">
                          {card.quick}
                        </span>
                        <span className="text-[11px] text-[#71717A] tabular-nums">
                          {count}개
                        </span>
                      </div>
                      <p className="text-[11px] text-[#52525B] truncate">
                        {card.desc}
                      </p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateToFeed(card.feed, '')}
                    aria-label={`${card.quick} 피드 이동`}
                    className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[#52525B] hover:text-[#6D28D9]"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* 가격대 필터 */}
        <section className="space-y-2.5">
          <h2 className="text-[14px] font-bold text-[#18181B]">가격대별 찾기</h2>
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {PRICE_RANGES.map((range) => {
              const active = priceRange === range.key;
              return (
                <button
                  key={range.key}
                  type="button"
                  onClick={() => setPriceRange(range.key)}
                  className={`min-h-[36px] px-3 py-1.5 rounded-xl text-[12px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-[#18181B] text-white'
                      : 'bg-white border border-[#E7E1D8] text-[#52525B]'
                  }`}
                >
                  {range.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* 필터 결과 미리보기 */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-[14px] font-bold text-[#18181B]">
              탐색 상품{' '}
              <span className="text-[#6D28D9] tabular-nums">{filtered.length}</span>
            </h2>
          </div>

          <div className="space-y-2">
            {filtered.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => openProductDetail(p.id)}
                className="w-full p-2.5 rounded-2xl bg-white border border-[#E7E1D8] flex items-center gap-3 text-left hover:border-[#6D28D9] transition-colors"
              >
                <div className="w-16 h-16 rounded-xl overflow-hidden bg-[#F3EEE6] shrink-0">
                  <ProductImage src={p.imageUrl} alt={p.name} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[11px] font-medium text-[#71717A]">
                    {p.quickCategory} · {p.badge}
                  </div>
                  <div className="text-[13px] font-bold text-[#18181B] truncate">
                    {p.name}
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[13px] font-extrabold text-[#18181B] tabular-nums">
                      {p.memberPrice.toLocaleString()}원
                    </span>
                    <span className="inline-flex items-center gap-0.5 text-[11px] text-[#52525B] tabular-nums">
                      <Star className="w-3 h-3 fill-[#F59E0B] text-[#F59E0B]" />
                      {p.rating.toFixed(1)} ({p.reviewCount})
                    </span>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#71717A] shrink-0" />
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
