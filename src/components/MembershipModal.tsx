import React, { useState } from 'react';
import { Check, Sparkles, X } from 'lucide-react';
import { usePagework } from '../store/usePageworkStore';

export function MembershipModal() {
  const {
    membershipModalOpen,
    setMembershipModalOpen,
    profile,
    completeQuickSignup,
  } = usePagework();

  const [nickname, setNickname] = useState(profile.nickname);

  if (!membershipModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await completeQuickSignup(nickname);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs">
      <div className="w-full max-w-[440px] bg-[#FAF7F2] rounded-t-3xl sm:rounded-3xl border border-[#E7E1D8] shadow-xl overflow-hidden animate-sheet-up">
        <div className="flex items-center justify-between px-4 py-3.5 bg-white border-b border-[#E7E1D8]">
          <div className="flex items-center gap-1.5 text-[15px] font-bold text-[#18181B]">
            <Sparkles className="w-4 h-4 text-[#6D28D9]" />
            <span>PAGEWORK 30초 회원 가입 &amp; 특가</span>
          </div>
          <button
            type="button"
            onClick={() => setMembershipModalOpen(false)}
            aria-label="멤버십 모달 닫기"
            className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center text-[#52525B]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <div className="p-4 rounded-2xl bg-[#F5F0FA] border border-[#E4D8F5] space-y-2">
            <span className="inline-block px-2 py-0.5 rounded bg-[#CCFBF1] text-[#0F766E] text-[11px] font-bold">
              회원 전용 상시 혜택
            </span>
            <h4 className="text-[16px] font-extrabold text-[#18181B]">
              자체 제작 전 품목 상시 15% 회원 특가
            </h4>
            <ul className="space-y-1.5 text-[12px] text-[#52525B]">
              <li className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-[#6D28D9]" />
                <span>첫 주문 즉시 적용 3,000원 웰컴 쿠폰 발급</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-[#6D28D9]" />
                <span>포토 리뷰 작성 시 최대 500P 적립금 지급</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-[#6D28D9]" />
                <span>30,000원 이상 구매 시 무료 당일 출고</span>
              </li>
            </ul>
          </div>

          <div className="space-y-1.5">
            <label className="block text-[12px] font-bold text-[#18181B]">
              스튜디오 활동 닉네임
            </label>
            <input
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="예: 필기왕 지민"
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-white border border-[#E7E1D8] text-[13px] text-[#18181B]"
            />
          </div>

          <button
            type="submit"
            className="w-full min-h-[48px] rounded-xl bg-[#6D28D9] text-white text-[14px] font-bold hover:bg-[#5B21B6]"
          >
            {profile.memberVerified
              ? '회원 혜택 유지 & 1,000P 보너스 받기'
              : '30초 만에 가입하고 15% 특가 받기'}
          </button>
        </form>
      </div>
    </div>
  );
}
