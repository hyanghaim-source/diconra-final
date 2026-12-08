import React, { useEffect, useRef, useState } from 'react';
import { Camera, ImagePlus, RefreshCw, Upload, X, Check } from 'lucide-react';
import { uploadPageworkMedia } from '../lib/supabase';

interface CameraCaptureModalProps {
  isOpen: boolean;
  onClose: () => void;
  folder: 'reviews' | 'products' | 'avatars';
  title?: string;
  onUploaded: (url: string, mode: 'supabase' | 'local') => void;
}

export function CameraCaptureModal({
  isOpen,
  onClose,
  folder,
  title = '사진 촬영 및 업로드',
  onUploaded,
}: CameraCaptureModalProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const nativeCameraInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [capturedPreview, setCapturedPreview] = useState<string | null>(null);
  const [capturedBlob, setCapturedBlob] = useState<Blob | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const stopStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    if (!isOpen) {
      stopStream();
      setCapturedPreview(null);
      setCapturedBlob(null);
      setCameraError(null);
    }
    return () => {
      stopStream();
    };
  }, [isOpen]);

  const startCamera = async (mode: 'environment' | 'user' = facingMode) => {
    setCameraError(null);
    setCapturedPreview(null);
    setCapturedBlob(null);
    stopStream();

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError(
        '이 브라우저에서는 실시간 웹캠 뷰파인더를 지원하지 않습니다. 아래 모바일 카메라 또는 앨범 선택을 이용해주세요.'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: mode, width: { ideal: 1280 }, height: { ideal: 960 } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          void videoRef.current.play();
        }
      }, 60);
    } catch {
      setCameraError(
        '카메라 권한이 차단되었거나 장치를 찾을 수 없습니다. 기기 카메라 직접 열기 또는 앨범 파일 선택을 사용해주세요.'
      );
      setCameraActive(false);
    }
  };

  const handleToggleFacing = () => {
    const next = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(next);
    if (cameraActive) {
      void startCamera(next);
    }
  };

  const handleSnapPhoto = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 1080;
    canvas.height = video.videoHeight || 810;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const previewUrl = URL.createObjectURL(blob);
        setCapturedBlob(blob);
        setCapturedPreview(previewUrl);
        stopStream();
      },
      'image/jpeg',
      0.9
    );
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    stopStream();
    setCameraError(null);
    setCapturedBlob(file);
    setCapturedPreview(URL.createObjectURL(file));
    e.target.value = '';
  };

  const handleConfirmUpload = async () => {
    if (!capturedBlob) return;
    setIsUploading(true);
    try {
      const { url, storageMode } = await uploadPageworkMedia(capturedBlob, folder);
      onUploaded(url, storageMode);
      onClose();
    } finally {
      setIsUploading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs">
      <div className="w-full max-w-[440px] bg-[#FAF7F2] rounded-t-3xl sm:rounded-3xl border border-[#E7E1D8] shadow-xl overflow-hidden animate-sheet-up">
        <div className="flex items-center justify-between px-4 py-3.5 bg-white border-b border-[#E7E1D8]">
          <h3 className="text-[15px] font-bold text-[#18181B]">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center text-[#52525B] hover:text-[#18181B]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          {capturedPreview ? (
            <div className="space-y-3">
              <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-black border border-[#E7E1D8]">
                <img
                  src={capturedPreview}
                  alt="촬영 또는 선택된 사진 미리보기"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setCapturedPreview(null);
                    setCapturedBlob(null);
                  }}
                  className="min-h-[44px] px-4 py-2.5 rounded-xl border border-[#D4CFC7] bg-white text-[13px] font-semibold text-[#18181B] hover:bg-[#F3EEE6] transition-colors"
                >
                  다시 선택
                </button>
                <button
                  type="button"
                  disabled={isUploading}
                  onClick={handleConfirmUpload}
                  className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#6D28D9] text-white text-[13px] font-semibold flex items-center justify-center gap-1.5 hover:bg-[#5B21B6] disabled:opacity-60 transition-colors"
                >
                  <Check className="w-4 h-4" />
                  {isUploading ? '업로드 중...' : '이 사진 사용하기'}
                </button>
              </div>
            </div>
          ) : cameraActive ? (
            <div className="space-y-3">
              <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-black border border-[#E7E1D8]">
                <video
                  ref={videoRef}
                  playsInline
                  muted
                  autoPlay
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={handleToggleFacing}
                  aria-label="카메라 전환"
                  className="absolute top-3 right-3 min-h-[40px] min-w-[40px] rounded-full bg-black/50 text-white flex items-center justify-center backdrop-blur-xs"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>
              <div className="flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={stopStream}
                  className="min-h-[44px] px-4 py-2 rounded-xl border border-[#D4CFC7] bg-white text-[13px] font-medium text-[#52525B]"
                >
                  취소
                </button>
                <button
                  type="button"
                  onClick={handleSnapPhoto}
                  className="min-h-[48px] px-6 py-2.5 rounded-full bg-[#6D28D9] text-white text-[14px] font-bold flex items-center gap-2 shadow-md active:scale-95 transition-transform"
                >
                  <Camera className="w-4 h-4" />
                  셔터 촬영하기
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {cameraError && (
                <div className="p-3 rounded-xl bg-[#FEF3C7] border border-[#FDE68A] text-[12px] leading-relaxed text-[#92400E]">
                  {cameraError}
                </div>
              )}

              <div className="grid grid-cols-1 gap-2.5">
                <button
                  type="button"
                  onClick={() => void startCamera('environment')}
                  className="min-h-[52px] w-full px-4 py-3 rounded-2xl bg-[#6D28D9] text-white flex items-center justify-between hover:bg-[#5B21B6] transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center">
                      <Camera className="w-5 h-5" />
                    </div>
                    <div className="text-left">
                      <div className="text-[14px] font-bold">카메라로 바로 촬영하기</div>
                      <div className="text-[11px] text-white/80">
                        실시간 뷰파인더로 제품·필기 사진 촬영
                      </div>
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => nativeCameraInputRef.current?.click()}
                  className="min-h-[52px] w-full px-4 py-3 rounded-2xl bg-white border border-[#E7E1D8] text-[#18181B] flex items-center justify-between hover:bg-[#F5F0FA] transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#F5F0FA] text-[#6D28D9] flex items-center justify-center">
                      <Upload className="w-5 h-5" />
                    </div>
                    <div className="text-left">
                      <div className="text-[14px] font-semibold">기기 기본 카메라 앱 열기</div>
                      <div className="text-[11px] text-[#71717A]">
                        모바일 기본 카메라 실행 (capture=&quot;environment&quot;)
                      </div>
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => galleryInputRef.current?.click()}
                  className="min-h-[52px] w-full px-4 py-3 rounded-2xl bg-white border border-[#E7E1D8] text-[#18181B] flex items-center justify-between hover:bg-[#F5F0FA] transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#CCFBF1] text-[#0F766E] flex items-center justify-center">
                      <ImagePlus className="w-5 h-5" />
                    </div>
                    <div className="text-left">
                      <div className="text-[14px] font-semibold">앨범 / 파일에서 사진 선택</div>
                      <div className="text-[11px] text-[#71717A]">
                        JPG, PNG, WEBP 이미지 업로드 (pagework-media)
                      </div>
                    </div>
                  </div>
                </button>
              </div>

              <input
                ref={nativeCameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleFileChange}
                className="hidden"
              />
              <input
                ref={galleryInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
