import React, { useMemo, useState } from 'react';
import {
  Check,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
} from 'lucide-react';
import { usePagework } from '../store/usePageworkStore';
import { ProductImage } from './ProductImage';

const FREE_SHIPPING_THRESHOLD = 30000;
const BASE_SHIPPING_FEE = 3000;

export function CartView() {
  const {
    cart,
    products,
    openProductDetail,
    navigateToFeed,
    updateCartQty,
    toggleCartItemSelected,
    toggleSelectAllCart,
    removeCartItems,
    openCheckout,
  } = usePagework();

  const [editMode, setEditMode] = useState(false);

  const enrichedCart = useMemo(() => {
    return cart
      .map((item) => {
        const product = products.find((p) => p.id === item.productId);
        if (!product) return null;
        return { ...item, product };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));
  }, [cart, products]);

  const selectedItems = enrichedCart.filter((c) => c.selected);
  const allSelected =
    enrichedCart.length > 0 && selectedItems.length === enrichedCart.length;

  const totalOriginal = selectedItems.reduce(
    (sum, item) => sum + item.product.originalPrice * item.quantity,
    0
  );
  const totalMemberSubtotal = selectedItems.reduce(
    (sum, item) => sum + item.product.memberPrice * item.quantity,
    0
  );
  const memberDiscount = totalOriginal - totalMemberSubtotal;

  const shippingFee =
    selectedItems.length === 0
      ? 0
      : totalMemberSubtotal >= FREE_SHIPPING_THRESHOLD
      ? 0
      : BASE_SHIPPING_FEE;

  const finalExpectedAmount = totalMemberSubtotal + shippingFee;
  const remainingForFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD - totalMemberSubtotal
  );
  const progressPct = Math.min(
    100,
    Math.round((totalMemberSubtotal / FREE_SHIPPING_THRESHOLD) * 100)
  );
  const selectedTotalQty = selectedItems.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const handleCheckoutClick = () => {
    if (selectedItems.length === 0) return;
    openCheckout({
      items: selectedItems.map((s) => ({
        productId: s.productId,
        optionName: s.optionName,
        quantity: s.quantity,
      })),
      fromCart: true,
    });
  };

  return (
    <div className="pb-40">
      {/* 상단 헤더 */}
      <header className="sticky top-0 z-20 h-13 px-4 bg-[#FAF7F2]/95 backdrop-blur-md border-b border-[#E7E1D8] flex items-center justify-between">
        <h1 className="text-[17px] font-bold text-[#18181B] tabular-nums">
          장바구니 ({enrichedCart.length})
        </h1>
        {enrichedCart.length > 0 && (
          <button
            type="button"
            onClick={() => setEditMode((v) => !v)}
            className="min-h-[40px] px-2 text-[13px] font-semibold text-[#52525B] hover:text-[#18181B]"
          >
            {editMode ? '완료' : '편집'}
          </button>
        )}
      </header>

      {enrichedCart.length === 0 ? (
        <div className="px-4 pt-16 text-center space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-[#F5F0FA] text-[#6D28D9] flex items-center justify-center mx-auto">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <p className="text-[15px] font-bold text-[#18181B]">
            장바구니가 비어 있어요
          </p>
          <p className="text-[13px] text-[#71717A]">
            PAGEWORK 자체 제작 120g 노트와 필기구를 담아보세요.
          </p>
          <button
            type="button"
            onClick={() => navigateToFeed('전체', '')}
            className="mt-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#6D28D9] text-white text-[13px] font-bold"
          >
            마켓플레이스 구경하기
          </button>
        </div>
      ) : (
        <div className="px-4 pt-3.5 space-y-4">
          {/* 무료배송 프로그레스 바 */}
          <section className="p-3.5 rounded-2xl bg-white border border-[#E7E1D8] space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[12px] font-semibold text-[#18181B]">
                <Truck className="w-4 h-4 text-[#6D28D9] shrink-0" />
                {remainingForFreeShipping > 0 ? (
                  <span className="tabular-nums">
                    30,000원 이상 무료배송!{' '}
                    <strong className="text-[#6D28D9]">
                      {remainingForFreeShipping.toLocaleString()}원
                    </strong>
                    만 더 담으면 배송비 0원
                  </span>
                ) : (
                  <span className="text-[#0F766E] font-bold">
                    30,000원 이상 무료배송 달성! 배송비 0원 적용
                  </span>
                )}
              </div>
              {remainingForFreeShipping > 0 && (
                <button
                  type="button"
                  onClick={() => navigateToFeed('필기구', '')}
                  className="text-[11px] font-bold text-[#6D28D9] shrink-0 whitespace-nowrap"
                >
                  더 담기 →
                </button>
              )}
            </div>
            <div className="h-2 w-full rounded-full bg-[#F3EEE6] overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  remainingForFreeShipping === 0
                    ? 'bg-[#0F766E]'
                    : 'bg-[#6D28D9]'
                }`}
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </section>

          {/* 전체 선택 / 선택 삭제 */}
          <div className="flex items-center justify-between px-1">
            <button
              type="button"
              onClick={() => void toggleSelectAllCart(!allSelected)}
              className="min-h-[40px] inline-flex items-center gap-2 text-[13px] font-semibold text-[#18181B]"
            >
              <span
                className={`w-5 h-5 rounded-md flex items-center justify-center border transition-colors ${
                  allSelected
                    ? 'bg-[#6D28D9] border-[#6D28D9] text-white'
                    : 'bg-white border-[#D4CFC7]'
                }`}
              >
                {allSelected && <Check className="w-3.5 h-3.5" />}
              </span>
              전체 선택 ({selectedItems.length}/{enrichedCart.length})
            </button>

            <button
              type="button"
              disabled={selectedItems.length === 0}
              onClick={() =>
                void removeCartItems(selectedItems.map((i) => i.id))
              }
              className="min-h-[40px] px-2 text-[12px] font-semibold text-[#52525B] hover:text-[#DC2626] disabled:opacity-40"
            >
              선택 삭제
            </button>
          </div>

          {/* 장바구니 아이템 목록 */}
          <div className="space-y-2.5">
            {enrichedCart.map((item) => (
              <div
                key={item.id}
                className="p-3.5 rounded-2xl bg-white border border-[#E7E1D8] flex items-start gap-3"
              >
                <button
                  type="button"
                  onClick={() => void toggleCartItemSelected(item.id)}
                  aria-label={`${item.product.name} 선택`}
                  className="mt-1 min-w-[24px] min-h-[24px] flex items-center justify-center"
                >
                  <span
                    className={`w-5 h-5 rounded-md flex items-center justify-center border transition-colors ${
                      item.selected
                        ? 'bg-[#6D28D9] border-[#6D28D9] text-white'
                        : 'bg-white border-[#D4CFC7]'
                    }`}
                  >
                    {item.selected && <Check className="w-3.5 h-3.5" />}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => openProductDetail(item.product.id)}
                  className="w-18 h-18 rounded-xl overflow-hidden bg-[#F3EEE6] shrink-0"
                >
                  <ProductImage
                    src={item.product.imageUrl}
                    alt={item.product.name}
                  />
                </button>

                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => openProductDetail(item.product.id)}
                      className="text-left"
                    >
                      <div className="text-[13px] font-bold text-[#18181B] leading-snug">
                        {item.product.name}
                      </div>
                      <div className="text-[11px] text-[#71717A] mt-0.5">
                        옵션: {item.optionName}
                      </div>
                    </button>

                    {editMode && (
                      <button
                        type="button"
                        aria-label="상품 삭제"
                        onClick={() => void removeCartItems([item.id])}
                        className="min-h-[32px] min-w-[32px] flex items-center justify-center text-[#71717A] hover:text-[#DC2626]"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        aria-label="수량 감소"
                        onClick={() => void updateCartQty(item.id, -1)}
                        className="w-7 h-7 rounded-lg bg-[#FAF7F2] border border-[#E7E1D8] flex items-center justify-center text-[#18181B]"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-6 text-center text-[13px] font-bold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label="수량 증가"
                        onClick={() => void updateCartQty(item.id, 1)}
                        className="w-7 h-7 rounded-lg bg-[#FAF7F2] border border-[#E7E1D8] flex items-center justify-center text-[#18181B]"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <div className="text-right">
                      <div className="text-[11px] text-[#71717A] line-through tabular-nums">
                        {(
                          item.product.originalPrice * item.quantity
                        ).toLocaleString()}
                        원
                      </div>
                      <div className="text-[14px] font-extrabold text-[#18181B] tabular-nums">
                        {(
                          item.product.memberPrice * item.quantity
                        ).toLocaleString()}
                        원
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* 결제 요약 박스 */}
          <section className="p-4 rounded-2xl bg-white border border-[#E7E1D8] space-y-2.5">
            <h2 className="text-[14px] font-bold text-[#18181B]">결제 예정 금액</h2>
            <div className="space-y-1.5 text-[13px]">
              <div className="flex items-center justify-between text-[#52525B]">
                <span>총 상품금액</span>
                <span className="tabular-nums font-medium text-[#18181B]">
                  {totalOriginal.toLocaleString()}원
                </span>
              </div>
              <div className="flex items-center justify-between text-[#52525B]">
                <span>회원 등급 할인 (15% 특가)</span>
                <span className="tabular-nums font-semibold text-[#7C3AED]">
                  -{memberDiscount.toLocaleString()}원
                </span>
              </div>
              <div className="flex items-center justify-between text-[#52525B]">
                <span>배송비</span>
                <span className="tabular-nums font-medium text-[#18181B]">
                  {shippingFee === 0
                    ? '0원 (무료배송)'
                    : `${shippingFee.toLocaleString()}원`}
                </span>
              </div>
            </div>
            <div className="pt-2.5 border-t border-[#E7E1D8] flex items-center justify-between">
              <span className="text-[14px] font-bold text-[#18181B]">
                총 결제 예정 금액
              </span>
              <span className="text-[18px] font-extrabold text-[#6D28D9] tabular-nums">
                {finalExpectedAmount.toLocaleString()}원
              </span>
            </div>
          </section>
        </div>
      )}

      {/* 하단 고정 주문·결제 CTA */}
      {enrichedCart.length > 0 && (
        <div className="fixed bottom-[64px] left-1/2 -translate-x-1/2 w-full max-w-[440px] z-30 bg-[#FAF7F2]/95 backdrop-blur-md border-t border-[#E7E1D8] px-4 py-2.5">
          <button
            type="button"
            disabled={selectedItems.length === 0}
            onClick={handleCheckoutClick}
            className="w-full min-h-[48px] rounded-xl bg-[#6D28D9] text-white text-[14px] font-bold hover:bg-[#5B21B6] disabled:opacity-45 active:scale-[0.99] transition-all tabular-nums"
          >
            {selectedItems.length === 0
              ? '주문할 상품을 선택해주세요'
              : `${selectedTotalQty}개 상품 주문·결제하기 (${finalExpectedAmount.toLocaleString()}원)`}
          </button>
        </div>
      )}
    </div>
  );
}
