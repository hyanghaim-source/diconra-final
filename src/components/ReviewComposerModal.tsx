import React, { useState } from 'react';
import { Camera, Star, Trash2, X } from 'lucide-react';
import { usePagework } from '../store/usePageworkStore';
import { ReviewCategoryTag } from '../types/pagework';
import { CameraCaptureModal } from './CameraCaptureModal';
import { ProductImage } from './ProductImage';

const REVIEW_TAGS: ReviewCategoryTag[] = ['필기용', '다꾸·스케치', '회원 리뷰'];

export function ReviewComposerModal() {
  const {
    reviewTarget,
    closeReviewComposer,
    products,
    submitReview,
    showToast,
  } = usePagework();

  const [rating, setRating] = useState(5);
  const [categoryTag, setCategoryTag] = useState<ReviewCategoryTag>('필기용');
  const [content, setContent] = useState('');
  const [photoUrls, setPhotoUrls] = useState<string[]>([]);
  const [cameraModalOpen, setCameraModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (!reviewTarget) return null;

  const product = products.find((p) => p.id === reviewTarget.productId);
  if (!product) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (content.trim().length < 5) {
      showToast('리뷰 내용을 5자 이상 작성해주세요');
      return;
    }
    setSubmitting(true);
    try {
      await submitReview({
        productId: product.id,
        orderId: reviewTarget.orderId,
        rating,
        categoryTag,
        content: content.trim(),
        photoUrls,
      });
      setContent('');
      setPhotoUrls([]);
      setRating(5);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs">
        <div className="w-full max-w-[440px] bg-[#FAF7F2] rounded-t-3xl sm:rounded-3xl border border-[#E7E1D8] shadow-xl overflow-hidden animate-sheet-up max-h-[92vh] flex flex-col">
          <div className="flex items-center justify-between px-4 py-3.5 bg-white border-b border-[#E7E1D8] shrink-0">
            <h3 className="text-[15px] font-bold text-[#18181B]">포토 리뷰 작성</h3>
            <button
              type="button"
              onClick={closeReviewComposer}
              aria-label="리뷰 작성 닫기"
              className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center text-[#52525B]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form
            onSubmit={handleSubmit}
            className="p-4 space-y-4 overflow-y-auto flex-1"
          >
            {/* 대상 상품 요약 */}
            <div className="flex items-center gap-3 p-3 rounded-2xl bg-white border border-[#E7E1D8]">
              <div className="w-12 h-12 rounded-xl overflow-hidden bg-[#F3EEE6] shrink-0">
                <ProductImage src={product.imageUrl} alt={product.name} />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-medium text-[#6D28D9]">
                  {product.badge}
                </div>
                <div className="text-[13px] font-bold text-[#18181B] truncate">
                  {product.name}
                </div>
              </div>
            </div>

            {/* 별점 */}
            <div className="space-y-1.5">
              <label className="block text-[12px] font-bold text-[#18181B]">
                만족도 평가
              </label>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    aria-label={`${star}점`}
                    className="min-h-[44px] min-w-[44px] rounded-xl bg-white border border-[#E7E1D8] flex items-center justify-center"
                  >
                    <Star
                      className={`w-5 h-5 ${
                        star <= rating
                          ? 'fill-[#F59E0B] text-[#F59E0B]'
                          : 'text-[#D4CFC7]'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* 사용 용도 태그 */}
            <div className="space-y-1.5">
              <label className="block text-[12px] font-bold text-[#18181B]">
                주 사용 용도
              </label>
              <div className="flex items-center gap-2">
                {REVIEW_TAGS.map((tag) => {
                  const active = categoryTag === tag;
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setCategoryTag(tag)}
                      className={`min-h-[38px] px-3 py-1.5 rounded-xl text-[12px] font-semibold transition-colors ${
                        active
                          ? 'bg-[#6D28D9] text-white'
                          : 'bg-white border border-[#E7E1D8] text-[#52525B]'
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 카메라 촬영 & 사진 첨부 */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-[12px] font-bold text-[#18181B]">
                  실사용 사진 첨부 (포토 리뷰 +500P)
                </label>
                <span className="text-[11px] text-[#71717A] tabular-nums">
                  {photoUrls.length}/4장
                </span>
              </div>

              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                {photoUrls.length < 4 && (
                  <button
                    type="button"
                    onClick={() => setCameraModalOpen(true)}
                    className="w-20 h-20 rounded-2xl border-2 border-dashed border-[#6D28D9]/40 bg-[#F5F0FA] text-[#6D28D9] flex flex-col items-center justify-center gap-1 shrink-0 hover:bg-[#EDE4FA] transition-colors"
                  >
                    <Camera className="w-5 h-5" />
                    <span className="text-[11px] font-bold">카메라/앨범</span>
                  </button>
                )}

                {photoUrls.map((url, idx) => (
                  <div
                    key={`${url}-${idx}`}
                    className="relative w-20 h-20 rounded-2xl overflow-hidden border border-[#E7E1D8] bg-white shrink-0"
                  >
                    <img
                      src={url}
                      alt={`첨부된 리뷰 사진 ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      aria-label="사진 삭제"
                      onClick={() =>
                        setPhotoUrls((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="absolute top-1 right-1 w-6 h-6 rounded-full bg-black/65 text-white flex items-center justify-center"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* 본문 */}
            <div className="space-y-1.5">
              <label className="block text-[12px] font-bold text-[#18181B]">
                사용 후기
              </label>
              <textarea
                rows={4}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="종이 질감, 필기감, 잉크 뒷비침 여부, 데스크 셋업 활용 팁 등을 자유롭게 남겨주세요."
                className="w-full p-3.5 rounded-2xl bg-white border border-[#E7E1D8] text-[13px] text-[#18181B] placeholder:text-[#71717A] focus:outline-none focus:border-[#6D28D9] resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[48px] rounded-xl bg-[#6D28D9] text-white text-[14px] font-bold hover:bg-[#5B21B6] disabled:opacity-60 transition-colors"
            >
              {submitting ? '리뷰 등록 중...' : '리뷰 등록하고 적립금 받기'}
            </button>
          </form>
        </div>
      </div>

      <CameraCaptureModal
        isOpen={cameraModalOpen}
        onClose={() => setCameraModalOpen(false)}
        folder="reviews"
        title="리뷰 사진 촬영 / 업로드"
        onUploaded={(url, mode) => {
          setPhotoUrls((prev) => [...prev, url].slice(0, 4));
          showToast(
            mode === 'supabase'
              ? 'Supabase Storage(pagework-media)에 업로드되었어요'
              : '사진이 리뷰에 첨부되었어요'
          );
        }}
      />
    </>
  );
}
