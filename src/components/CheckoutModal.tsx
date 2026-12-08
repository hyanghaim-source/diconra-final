import React, { useMemo, useState } from 'react';
import { CheckCircle2, CreditCard, ShieldCheck, X } from 'lucide-react';
import { usePagework } from '../store/usePageworkStore';
import { Order } from '../types/pagework';
import { ProductImage } from './ProductImage';

const PAYMENT_METHODS = [
  '카카오페이',
  '네이버페이',
  '토스페이',
  '신용/체크카드',
];

export function CheckoutModal() {
  const {
    checkoutDraft,
    closeCheckout,
    products,
    profile,
    coupons,
    placeOrder,
    setActiveTab,
    closeProductDetail,
  } = usePagework();

  const [paymentMethod, setPaymentMethod] = useState('카카오페이');
  const [recipientName, setRecipientName] = useState('김지민');
  const [recipientPhone, setRecipientPhone] = useState('010-4829-1920');
  const [address, setAddress] = useState('서울특별시 마포구 양화로 160, 4층');
  const [selectedCouponId, setSelectedCouponId] = useState<string>('');
  const [useAllPoints, setUseAllPoints] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);

  const lines = useMemo(() => {
    if (!checkoutDraft) return [];
    return checkoutDraft.items
      .map((line) => {
        const product = products.find((p) => p.id === line.productId);
        if (!product) return null;
        return { ...line, product };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));
  }, [checkoutDraft, products]);

  if (!checkoutDraft) return null;

  const subtotal = lines.reduce(
    (sum, l) => sum + l.product.memberPrice * l.quantity,
    0
  );
  const baseShipping = subtotal >= 30000 ? 0 : 3000;
  const chosenCoupon = coupons.find((c) => c.id === selectedCouponId);
  const couponValid =
    chosenCoupon && subtotal >= chosenCoupon.minOrderAmount;
  const shippingFee =
    couponValid && chosenCoupon.id === 'cp-3' ? 0 : baseShipping;
  const couponDiscount =
    couponValid && chosenCoupon.id !== 'cp-3'
      ? chosenCoupon.discountAmount
      : 0;
  const pointsUsed = useAllPoints
    ? Math.min(profile.points, Math.max(0, subtotal - couponDiscount))
    : 0;
  const finalAmount = Math.max(
    0,
    subtotal - couponDiscount - pointsUsed + shippingFee
  );

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    setProcessing(true);
    try {
      const order = await placeOrder({
        paymentMethod,
        recipientName: recipientName.trim() || '김지민',
        recipientPhone: recipientPhone.trim() || '010-0000-0000',
        address: address.trim() || '서울특별시 마포구 양화로 160',
        usePoints: pointsUsed,
        couponId: couponValid ? chosenCoupon?.id : undefined,
      });
      if (order) {
        setCompletedOrder(order);
      }
    } finally {
      setProcessing(false);
    }
  };

  const handleFinish = (goToMyPage: boolean) => {
    setCompletedOrder(null);
    closeCheckout();
    closeProductDetail();
    if (goToMyPage) {
      setActiveTab('mypage');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs">
      <div className="w-full max-w-[440px] bg-[#FAF7F2] rounded-t-3xl sm:rounded-3xl border border-[#E7E1D8] shadow-2xl overflow-hidden animate-sheet-up max-h-[92vh] flex flex-col">
        <div className="flex items-center justify-between px-4 py-3.5 bg-white border-b border-[#E7E1D8] shrink-0">
          <h3 className="text-[15px] font-bold text-[#18181B]">
            {completedOrder ? '주문 · 결제 완료' : '주문서 작성 및 결제'}
          </h3>
          <button
            type="button"
            onClick={() => handleFinish(false)}
            aria-label="결제 창 닫기"
            className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center text-[#52525B]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {completedOrder ? (
          <div className="p-5 space-y-5 overflow-y-auto">
            <div className="text-center space-y-2 pt-2">
              <div className="w-14 h-14 rounded-full bg-[#CCFBF1] text-[#0F766E] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h4 className="text-[18px] font-extrabold text-[#18181B]">
                주문이 정상적으로 완료되었습니다
              </h4>
              <p className="text-[12px] text-[#52525B] font-mono tabular-nums">
                주문번호 {completedOrder.orderNumber}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white border border-[#E7E1D8] space-y-2.5 text-[13px]">
              <div className="flex justify-between">
                <span className="text-[#52525B]">결제 수단</span>
                <span className="font-bold text-[#18181B]">
                  {completedOrder.paymentMethod}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#52525B]">배송지</span>
                <span className="font-medium text-[#18181B] text-right max-w-[220px] truncate">
                  {completedOrder.address}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#E7E1D8]">
                <span className="font-bold text-[#18181B]">최종 결제 금액</span>
                <span className="text-[16px] font-extrabold text-[#6D28D9] tabular-nums">
                  {completedOrder.finalAmount.toLocaleString()}원
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => handleFinish(false)}
                className="min-h-[46px] rounded-xl border border-[#E7E1D8] bg-white text-[13px] font-bold text-[#18181B]"
              >
                쇼핑 계속하기
              </button>
              <button
                type="button"
                onClick={() => handleFinish(true)}
                className="min-h-[46px] rounded-xl bg-[#6D28D9] text-white text-[13px] font-bold"
              >
                구매내역 확인하기
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handlePay}
            className="p-4 space-y-4 overflow-y-auto flex-1"
          >
            {/* 주문 상품 */}
            <div className="p-3.5 rounded-2xl bg-white border border-[#E7E1D8] space-y-2.5">
              <div className="text-[12px] font-bold text-[#18181B]">
                주문 상품 ({lines.length}건)
              </div>
              {lines.map((line, i) => (
                <div
                  key={`${line.productId}-${i}`}
                  className="flex items-center gap-3"
                >
                  <div className="w-12 h-12 rounded-xl overflow-hidden bg-[#F3EEE6] shrink-0">
                    <ProductImage
                      src={line.product.imageUrl}
                      alt={line.product.name}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[13px] font-bold text-[#18181B] truncate">
                      {line.product.name}
                    </div>
                    <div className="text-[11px] text-[#71717A] tabular-nums">
                      {line.optionName} · {line.quantity}개
                    </div>
                  </div>
                  <div className="text-[13px] font-extrabold text-[#18181B] tabular-nums shrink-0">
                    {(line.product.memberPrice * line.quantity).toLocaleString()}원
                  </div>
                </div>
              ))}
            </div>

            {/* 배송 정보 */}
            <div className="p-3.5 rounded-2xl bg-white border border-[#E7E1D8] space-y-2.5">
              <div className="text-[12px] font-bold text-[#18181B]">배송 정보</div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  placeholder="수령인"
                  className="min-h-[40px] px-3 rounded-xl bg-[#FAF7F2] border border-[#E7E1D8] text-[12px]"
                />
                <input
                  type="text"
                  value={recipientPhone}
                  onChange={(e) => setRecipientPhone(e.target.value)}
                  placeholder="연락처"
                  className="min-h-[40px] px-3 rounded-xl bg-[#FAF7F2] border border-[#E7E1D8] text-[12px]"
                />
              </div>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="배송지 주소"
                className="w-full min-h-[40px] px-3 rounded-xl bg-[#FAF7F2] border border-[#E7E1D8] text-[12px]"
              />
            </div>

            {/* 쿠폰 & 적립금 */}
            <div className="p-3.5 rounded-2xl bg-white border border-[#E7E1D8] space-y-2.5">
              <div className="text-[12px] font-bold text-[#18181B]">
                쿠폰 / 적립금 적용
              </div>
              <select
                value={selectedCouponId}
                onChange={(e) => setSelectedCouponId(e.target.value)}
                className="w-full min-h-[40px] px-3 rounded-xl bg-[#FAF7F2] border border-[#E7E1D8] text-[12px] text-[#18181B]"
              >
                <option value="">
                  보유 쿠폰 선택 ({coupons.length}장 보유)
                </option>
                {coupons.map((cp) => {
                  const eligible = subtotal >= cp.minOrderAmount;
                  return (
                    <option key={cp.id} value={cp.id} disabled={!eligible}>
                      {cp.title} (-{cp.discountAmount.toLocaleString()}원)
                      {!eligible
                        ? ` · ${cp.minOrderAmount.toLocaleString()}원 이상`
                        : ''}
                    </option>
                  );
                })}
              </select>

              <label className="flex items-center justify-between pt-1 cursor-pointer">
                <span className="text-[12px] text-[#52525B] tabular-nums">
                  적립금 전액 사용 (보유 {profile.points.toLocaleString()}P)
                </span>
                <input
                  type="checkbox"
                  checked={useAllPoints}
                  onChange={(e) => setUseAllPoints(e.target.checked)}
                  className="w-4 h-4 accent-[#6D28D9]"
                />
              </label>
            </div>

            {/* 결제 수단 */}
            <div className="p-3.5 rounded-2xl bg-white border border-[#E7E1D8] space-y-2.5">
              <div className="text-[12px] font-bold text-[#18181B] flex items-center gap-1.5">
                <CreditCard className="w-4 h-4 text-[#6D28D9]" />
                결제 수단
              </div>
              <div className="grid grid-cols-2 gap-2">
                {PAYMENT_METHODS.map((method) => {
                  const active = paymentMethod === method;
                  return (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setPaymentMethod(method)}
                      className={`min-h-[42px] px-3 rounded-xl border text-[12px] font-bold transition-colors ${
                        active
                          ? 'border-[#6D28D9] bg-[#F5F0FA] text-[#6D28D9]'
                          : 'border-[#E7E1D8] bg-[#FAF7F2] text-[#18181B]'
                      }`}
                    >
                      {method}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 최종 결제 금액 요약 */}
            <div className="p-3.5 rounded-2xl bg-[#F5F0FA] border border-[#E4D8F5] space-y-1.5 text-[12px]">
              <div className="flex justify-between text-[#52525B]">
                <span>회원 할인가 합계</span>
                <span className="tabular-nums">{subtotal.toLocaleString()}원</span>
              </div>
              {couponDiscount > 0 && (
                <div className="flex justify-between text-[#6D28D9] font-semibold">
                  <span>쿠폰 할인</span>
                  <span className="tabular-nums">
                    -{couponDiscount.toLocaleString()}원
                  </span>
                </div>
              )}
              {pointsUsed > 0 && (
                <div className="flex justify-between text-[#6D28D9] font-semibold">
                  <span>적립금 사용</span>
                  <span className="tabular-nums">
                    -{pointsUsed.toLocaleString()}원
                  </span>
                </div>
              )}
              <div className="flex justify-between text-[#52525B]">
                <span>배송비</span>
                <span className="tabular-nums">{shippingFee.toLocaleString()}원</span>
              </div>
              <div className="flex justify-between pt-1.5 border-t border-[#E4D8F5] text-[15px] font-extrabold text-[#18181B]">
                <span>최종 결제 금액</span>
                <span className="text-[#6D28D9] tabular-nums">
                  {finalAmount.toLocaleString()}원
                </span>
              </div>
            </div>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#71717A]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#0F766E]" />
              <span>PAGEWORK 안전 결제 시스템 보호 중</span>
            </div>

            <button
              type="submit"
              disabled={processing}
              className="w-full min-h-[48px] rounded-xl bg-[#6D28D9] text-white text-[14px] font-bold hover:bg-[#5B21B6] disabled:opacity-60 tabular-nums"
            >
              {processing
                ? '결제 처리 중...'
                : `${finalAmount.toLocaleString()}원 결제하기`}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
