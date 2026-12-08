export type TabRoute = 'home' | 'feed' | 'category' | 'cart' | 'mypage';

export type FeedCategory =
  | '전체'
  | '문구·노트'
  | '필기구'
  | '문구 세트'
  | '생활잡화'
  | '디지털 기기';

export type QuickCategory =
  | '노트·다이어리'
  | '필기류·펜'
  | '문구 세트'
  | '생활잡화'
  | '디지털 기기';

export type SortOption = '인기순' | '낮은 가격순' | '높은 가격순' | '평점순';

export type ReviewCategoryTag = '필기용' | '다꾸·스케치' | '회원 리뷰';

export interface Product {
  id: string;
  name: string;
  subtitle: string;
  feedCategory: Exclude<FeedCategory, '전체'>;
  quickCategory: QuickCategory;
  badge: string;
  originalPrice: number;
  memberPrice: number;
  rating: number;
  reviewCount: number;
  stockAlert: string;
  isInHouse: boolean;
  isBestSet: boolean;
  imageUrl: string;
  galleryUrls: string[];
  options: string[];
  description: string;
  specs: string[];
  companionIds: string[];
}

export interface UserProfile {
  id: string;
  nickname: string;
  avatarUrl: string;
  tier: string;
  memberVerified: boolean;
  couponsCount: number;
  points: number;
  totalSpentForTier: number;
  nextTierGoal: number;
  totalSavedAmount: number;
}

export interface CartItem {
  id: string;
  productId: string;
  optionName: string;
  quantity: number;
  selected: boolean;
}

export interface Review {
  id: string;
  productId: string;
  productName: string;
  authorName: string;
  isMine?: boolean;
  rating: number;
  categoryTag: ReviewCategoryTag;
  content: string;
  photoUrls: string[];
  createdAt: string;
}

export interface OrderItemSummary {
  productId: string;
  productName: string;
  optionName: string;
  quantity: number;
  unitPrice: number;
  imageUrl: string;
  reviewed: boolean;
}

export interface Order {
  id: string;
  orderNumber: string;
  items: OrderItemSummary[];
  totalProductAmount: number;
  discountAmount: number;
  shippingFee: number;
  finalAmount: number;
  paymentMethod: string;
  status: '배송완료' | '구매확정' | '배송준비중';
  recipientName: string;
  recipientPhone: string;
  address: string;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  timeAgo: string;
  read: boolean;
}

export interface Coupon {
  id: string;
  title: string;
  discountAmount: number;
  minOrderAmount: number;
  expiresAt: string;
  badge: string;
}

export interface SupabaseConnectionConfig {
  url: string;
  anonKey: string;
}
