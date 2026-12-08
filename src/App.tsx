import React from 'react';
import {
  Grid2x2,
  Home,
  LayoutGrid,
  ShoppingBag,
  User,
} from 'lucide-react';
import { CartView } from './components/CartView';
import { CategoryView } from './components/CategoryView';
import { CheckoutModal } from './components/CheckoutModal';
import { FeedView } from './components/FeedView';
import { HomeView } from './components/HomeView';
import { MembershipModal } from './components/MembershipModal';
import { MyPageView } from './components/MyPageView';
import { ProductDetailView } from './components/ProductDetailView';
import { ReviewComposerModal } from './components/ReviewComposerModal';
import { PageworkProvider, usePagework } from './store/usePageworkStore';
import { TabRoute } from './types/pagework';

const BOTTOM_TABS: {
  key: TabRoute;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { key: 'home', label: '홈', icon: Home },
  { key: 'feed', label: '피드', icon: LayoutGrid },
  { key: 'category', label: '카테고리', icon: Grid2x2 },
  { key: 'cart', label: '장바구니', icon: ShoppingBag },
  { key: 'mypage', label: '마이', icon: User },
];

function PageworkShell() {
  const {
    activeTab,
    setActiveTab,
    selectedProductId,
    cart,
    toastMessage,
  } = usePagework();

  const totalCartQty = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen w-full flex justify-center bg-[#EFEAE1]">
      <div className="w-full max-w-[440px] min-h-screen bg-[#FAF7F2] border-x border-[#E7E1D8] relative shadow-[0_0_40px_rgba(24,24,27,0.06)]">
        {/* 메인 뷰 영역 */}
        <main>
          {selectedProductId ? (
            <ProductDetailView />
          ) : activeTab === 'home' ? (
            <HomeView />
          ) : activeTab === 'feed' ? (
            <FeedView />
          ) : activeTab === 'category' ? (
            <CategoryView />
          ) : activeTab === 'cart' ? (
            <CartView />
          ) : (
            <MyPageView />
          )}
        </main>

        {/* 하단 고정 5탭 네비게이션 바 (상품 상세에서는 전용 구매 바 노출) */}
        {!selectedProductId && (
          <nav
            aria-label="하단 주 메뉴"
            className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[440px] z-30 h-16 bg-white/95 backdrop-blur-md border-t border-[#E7E1D8] grid grid-cols-5 items-center px-1"
          >
            {BOTTOM_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`relative min-h-[48px] flex flex-col items-center justify-center gap-1 transition-colors ${
                    isActive
                      ? 'text-[#6D28D9]'
                      : 'text-[#71717A] hover:text-[#18181B]'
                  }`}
                >
                  <div className="relative">
                    <Icon className="w-5 h-5" />
                    {tab.key === 'cart' && totalCartQty > 0 && (
                      <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#EF4444] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                        {totalCartQty}
                      </span>
                    )}
                  </div>
                  <span
                    className={`text-[10px] tracking-tight whitespace-nowrap ${
                      isActive ? 'font-bold' : 'font-medium'
                    }`}
                  >
                    {tab.label}
                  </span>
                </button>
              );
            })}
          </nav>
        )}

        {/* 전역 토스트 알림 */}
        {toastMessage && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 w-max max-w-[390px] px-4 py-2.5 rounded-full bg-[#18181B] text-white text-[12px] font-semibold shadow-lg animate-sheet-up"
          >
            {toastMessage}
          </div>
        )}

        {/* 전역 모달들 */}
        <MembershipModal />
        <CheckoutModal />
        <ReviewComposerModal />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <PageworkProvider>
      <PageworkShell />
    </PageworkProvider>
  );
}
