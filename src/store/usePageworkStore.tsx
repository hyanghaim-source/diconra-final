import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  SEED_CART_ITEMS,
  SEED_COUPONS,
  SEED_NOTIFICATIONS,
  SEED_ORDERS,
  SEED_PRODUCTS,
  SEED_PROFILE,
  SEED_REVIEWS,
  SEED_WISHLIST_IDS,
} from '../data/seed';
import {
  getSavedSupabaseConfig,
  getSupabaseClient,
  saveSupabaseConfig,
} from '../lib/supabase';
import {
  AppNotification,
  CartItem,
  Coupon,
  FeedCategory,
  Order,
  OrderItemSummary,
  Product,
  Review,
  ReviewCategoryTag,
  SupabaseConnectionConfig,
  TabRoute,
  UserProfile,
} from '../types/pagework';

const LOCAL_STATE_KEY = 'pagework_app_state_v1';

interface PersistedState {
  profile: UserProfile;
  products: Product[];
  cart: CartItem[];
  wishlistIds: string[];
  reviews: Review[];
  orders: Order[];
  notifications: AppNotification[];
  coupons: Coupon[];
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(LOCAL_STATE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      return {
        profile: parsed.profile || SEED_PROFILE,
        products: parsed.products && parsed.products.length > 0 ? parsed.products : SEED_PRODUCTS,
        cart: parsed.cart || SEED_CART_ITEMS,
        wishlistIds: parsed.wishlistIds || SEED_WISHLIST_IDS,
        reviews: parsed.reviews || SEED_REVIEWS,
        orders: parsed.orders || SEED_ORDERS,
        notifications: parsed.notifications || SEED_NOTIFICATIONS,
        coupons: parsed.coupons || SEED_COUPONS,
      };
    }
  } catch {
    // ignore corrupted local storage
  }
  return {
    profile: SEED_PROFILE,
    products: SEED_PRODUCTS,
    cart: SEED_CART_ITEMS,
    wishlistIds: SEED_WISHLIST_IDS,
    reviews: SEED_REVIEWS,
    orders: SEED_ORDERS,
    notifications: SEED_NOTIFICATIONS,
    coupons: SEED_COUPONS,
  };
}

export interface CheckoutDraft {
  items: {
    productId: string;
    optionName: string;
    quantity: number;
  }[];
  fromCart: boolean;
}

interface PageworkContextValue {
  activeTab: TabRoute;
  setActiveTab: (tab: TabRoute) => void;
  selectedProductId: string | null;
  openProductDetail: (productId: string) => void;
  closeProductDetail: () => void;

  feedCategory: FeedCategory;
  setFeedCategory: (cat: FeedCategory) => void;
  feedSearch: string;
  setFeedSearch: (q: string) => void;
  navigateToFeed: (category?: FeedCategory, search?: string) => void;

  profile: UserProfile;
  products: Product[];
  cart: CartItem[];
  wishlistIds: string[];
  reviews: Review[];
  orders: Order[];
  notifications: AppNotification[];
  coupons: Coupon[];

  toastMessage: string | null;
  showToast: (msg: string) => void;

  membershipModalOpen: boolean;
  setMembershipModalOpen: (open: boolean) => void;
  checkoutDraft: CheckoutDraft | null;
  openCheckout: (draft: CheckoutDraft) => void;
  closeCheckout: () => void;
  reviewTarget: { productId: string; orderId?: string } | null;
  openReviewComposer: (productId: string, orderId?: string) => void;
  closeReviewComposer: () => void;

  supabaseConnected: boolean;
  supabaseConfig: SupabaseConnectionConfig;
  updateSupabaseConnection: (cfg: SupabaseConnectionConfig) => Promise<boolean>;

  toggleWishlist: (productId: string) => Promise<void>;
  addToCart: (productId: string, optionName?: string, quantity?: number) => Promise<void>;
  updateCartQty: (cartItemId: string, delta: number) => Promise<void>;
  toggleCartItemSelected: (cartItemId: string) => Promise<void>;
  toggleSelectAllCart: (selected: boolean) => Promise<void>;
  removeCartItems: (cartItemIds: string[]) => Promise<void>;

  placeOrder: (params: {
    paymentMethod: string;
    recipientName: string;
    recipientPhone: string;
    address: string;
    usePoints: number;
    couponId?: string;
  }) => Promise<Order | null>;

  submitReview: (params: {
    productId: string;
    orderId?: string;
    rating: number;
    categoryTag: ReviewCategoryTag;
    content: string;
    photoUrls: string[];
  }) => Promise<void>;

  addProductPhoto: (productId: string, imageUrl: string) => Promise<void>;
  updateProfile: (patch: Partial<UserProfile>) => Promise<void>;
  completeQuickSignup: (nickname?: string) => Promise<void>;
  markAllNotificationsRead: () => void;
  resetDemoData: () => void;
}

const PageworkContext = createContext<PageworkContextValue | null>(null);

export function PageworkProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [activeTab, setActiveTab] = useState<TabRoute>('home');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [feedCategory, setFeedCategory] = useState<FeedCategory>('전체');
  const [feedSearch, setFeedSearch] = useState<string>('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [membershipModalOpen, setMembershipModalOpen] = useState(false);
  const [checkoutDraft, setCheckoutDraft] = useState<CheckoutDraft | null>(null);
  const [reviewTarget, setReviewTarget] = useState<{
    productId: string;
    orderId?: string;
  } | null>(null);
  const [supabaseConfig, setSupabaseConfig] = useState<SupabaseConnectionConfig>(
    getSavedSupabaseConfig
  );
  const [supabaseConnected, setSupabaseConnected] = useState<boolean>(
    () => Boolean(getSupabaseClient())
  );

  // Persist locally on every state update
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STATE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  // Initial Supabase sync if configured
  const syncFromSupabase = useCallback(async () => {
    const client = getSupabaseClient();
    if (!client) {
      setSupabaseConnected(false);
      return false;
    }
    try {
      const userId = state.profile.id || 'user-jimin';
      const [
        profileRes,
        productsRes,
        wishlistRes,
        cartRes,
        ordersRes,
        reviewsRes,
      ] = await Promise.all([
        client.from('profiles').select('*').eq('id', userId).maybeSingle(),
        client.from('products').select('*'),
        client.from('wishlist_items').select('*').eq('user_id', userId),
        client.from('cart_items').select('*').eq('user_id', userId),
        client.from('orders').select('*').eq('user_id', userId).order('created_at', { ascending: false }),
        client.from('reviews').select('*').order('created_at', { ascending: false }),
      ]);

      // If products table is empty on fresh Supabase project, seed it silently
      if (!productsRes.error && productsRes.data && productsRes.data.length === 0) {
        await client.from('products').upsert(
          SEED_PRODUCTS.map((p) => ({
            id: p.id,
            name: p.name,
            subtitle: p.subtitle,
            feed_category: p.feedCategory,
            quick_category: p.quickCategory,
            badge: p.badge,
            original_price: p.originalPrice,
            member_price: p.memberPrice,
            rating: p.rating,
            review_count: p.reviewCount,
            stock_alert: p.stockAlert,
            is_in_house: p.isInHouse,
            is_best_set: p.isBestSet,
            image_url: p.imageUrl,
            gallery_urls: p.galleryUrls,
            options: p.options,
            description: p.description,
            specs: p.specs,
            companion_ids: p.companionIds,
          }))
        );
      }

      if (!profileRes.error && !profileRes.data) {
        await client.from('profiles').upsert({
          id: state.profile.id,
          nickname: state.profile.nickname,
          avatar_url: state.profile.avatarUrl,
          tier: state.profile.tier,
          member_verified: state.profile.memberVerified,
          coupons_count: state.profile.couponsCount,
          points: state.profile.points,
          total_spent_for_tier: state.profile.totalSpentForTier,
          next_tier_goal: state.profile.nextTierGoal,
          total_saved_amount: state.profile.totalSavedAmount,
        });
      }

      setState((prev) => {
        const next = { ...prev };
        if (profileRes.data) {
          next.profile = {
            id: profileRes.data.id,
            nickname: profileRes.data.nickname,
            avatarUrl: profileRes.data.avatar_url || '',
            tier: profileRes.data.tier || 'PAGEWORK VIP',
            memberVerified: Boolean(profileRes.data.member_verified),
            couponsCount: Number(profileRes.data.coupons_count ?? 3),
            points: Number(profileRes.data.points ?? 2400),
            totalSpentForTier: Number(profileRes.data.total_spent_for_tier ?? 248000),
            nextTierGoal: Number(profileRes.data.next_tier_goal ?? 300000),
            totalSavedAmount: Number(profileRes.data.total_saved_amount ?? 36800),
          };
        }
        if (productsRes.data && productsRes.data.length > 0) {
          next.products = productsRes.data.map((row: Record<string, unknown>) => ({
            id: String(row.id),
            name: String(row.name),
            subtitle: String(row.subtitle || ''),
            feedCategory: (row.feed_category as Product['feedCategory']) || '문구·노트',
            quickCategory: (row.quick_category as Product['quickCategory']) || '노트·다이어리',
            badge: String(row.badge || '자체 제작'),
            originalPrice: Number(row.original_price),
            memberPrice: Number(row.member_price),
            rating: Number(row.rating ?? 4.9),
            reviewCount: Number(row.review_count ?? 0),
            stockAlert: String(row.stock_alert || ''),
            isInHouse: Boolean(row.is_in_house),
            isBestSet: Boolean(row.is_best_set),
            imageUrl: String(row.image_url || ''),
            galleryUrls: Array.isArray(row.gallery_urls) ? (row.gallery_urls as string[]) : [],
            options: Array.isArray(row.options) ? (row.options as string[]) : ['기본 옵션'],
            description: String(row.description || ''),
            specs: Array.isArray(row.specs) ? (row.specs as string[]) : [],
            companionIds: Array.isArray(row.companion_ids) ? (row.companion_ids as string[]) : [],
          }));
        }
        if (wishlistRes.data && wishlistRes.data.length > 0) {
          next.wishlistIds = wishlistRes.data.map((w: Record<string, unknown>) =>
            String(w.product_id)
          );
        }
        if (cartRes.data && cartRes.data.length > 0) {
          next.cart = cartRes.data.map((c: Record<string, unknown>) => ({
            id: String(c.id),
            productId: String(c.product_id),
            optionName: String(c.option_name),
            quantity: Number(c.quantity ?? 1),
            selected: Boolean(c.selected ?? true),
          }));
        }
        if (ordersRes.data && ordersRes.data.length > 0) {
          next.orders = ordersRes.data.map((o: Record<string, unknown>) => ({
            id: String(o.id),
            orderNumber: String(o.order_number),
            items: Array.isArray(o.items) ? (o.items as OrderItemSummary[]) : [],
            totalProductAmount: Number(o.total_product_amount),
            discountAmount: Number(o.discount_amount ?? 0),
            shippingFee: Number(o.shipping_fee ?? 0),
            finalAmount: Number(o.final_amount),
            paymentMethod: String(o.payment_method),
            status: (o.status as Order['status']) || '배송완료',
            recipientName: String(o.recipient_name || ''),
            recipientPhone: String(o.recipient_phone || ''),
            address: String(o.address || ''),
            createdAt: String(o.created_at),
          }));
        }
        if (reviewsRes.data && reviewsRes.data.length > 0) {
          next.reviews = reviewsRes.data.map((r: Record<string, unknown>) => ({
            id: String(r.id),
            productId: String(r.product_id),
            productName: String(r.product_name),
            authorName: String(r.author_name),
            isMine: Boolean(r.is_mine),
            rating: Number(r.rating),
            categoryTag: (r.category_tag as ReviewCategoryTag) || '회원 리뷰',
            content: String(r.content),
            photoUrls: Array.isArray(r.photo_urls) ? (r.photo_urls as string[]) : [],
            createdAt: String(r.created_at),
          }));
        }
        return next;
      });

      setSupabaseConnected(true);
      return true;
    } catch {
      setSupabaseConnected(false);
      return false;
    }
  }, [state.profile]);

  useEffect(() => {
    if (getSupabaseClient()) {
      void syncFromSupabase();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 2600);
    return () => clearTimeout(t);
  }, [toastMessage]);

  const openProductDetail = useCallback((productId: string) => {
    setSelectedProductId(productId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const closeProductDetail = useCallback(() => {
    setSelectedProductId(null);
  }, []);

  const navigateToFeed = useCallback(
    (category: FeedCategory = '전체', search = '') => {
      setSelectedProductId(null);
      setFeedCategory(category);
      if (search !== undefined) setFeedSearch(search);
      setActiveTab('feed');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const toggleWishlist = useCallback(
    async (productId: string) => {
      const exists = state.wishlistIds.includes(productId);
      setState((prev) => ({
        ...prev,
        wishlistIds: exists
          ? prev.wishlistIds.filter((id) => id !== productId)
          : [...prev.wishlistIds, productId],
      }));
      showToast(exists ? '찜 목록에서 해제했어요' : '찜 목록에 저장했어요');

      const client = getSupabaseClient();
      if (client) {
        try {
          if (exists) {
            await client
              .from('wishlist_items')
              .delete()
              .eq('user_id', state.profile.id)
              .eq('product_id', productId);
          } else {
            await client.from('wishlist_items').upsert({
              id: `wish-${state.profile.id}-${productId}`,
              user_id: state.profile.id,
              product_id: productId,
            });
          }
        } catch {
          // keep local state on error
        }
      }
    },
    [state.wishlistIds, state.profile.id, showToast]
  );

  const addToCart = useCallback(
    async (productId: string, optionName?: string, quantity = 1) => {
      const product = state.products.find((p) => p.id === productId);
      if (!product) return;
      const chosenOption = optionName || product.options[0] || '기본 옵션';
      let createdOrUpdated: CartItem | null = null;

      setState((prev) => {
        const existing = prev.cart.find(
          (item) => item.productId === productId && item.optionName === chosenOption
        );
        if (existing) {
          const updated = {
            ...existing,
            quantity: existing.quantity + quantity,
            selected: true,
          };
          createdOrUpdated = updated;
          return {
            ...prev,
            cart: prev.cart.map((c) => (c.id === existing.id ? updated : c)),
          };
        }
        const newItem: CartItem = {
          id: `cart-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          productId,
          optionName: chosenOption,
          quantity,
          selected: true,
        };
        createdOrUpdated = newItem;
        return {
          ...prev,
          cart: [...prev.cart, newItem],
        };
      });

      showToast(`${product.name} 장바구니에 담았어요`);

      const client = getSupabaseClient();
      if (client && createdOrUpdated) {
        const item = createdOrUpdated as CartItem;
        try {
          await client.from('cart_items').upsert({
            id: item.id,
            user_id: state.profile.id,
            product_id: item.productId,
            option_name: item.optionName,
            quantity: item.quantity,
            selected: item.selected,
          });
        } catch {
          // ignore
        }
      }
    },
    [state.products, state.profile.id, showToast]
  );

  const updateCartQty = useCallback(
    async (cartItemId: string, delta: number) => {
      let nextQty = 1;
      setState((prev) => ({
        ...prev,
        cart: prev.cart.map((c) => {
          if (c.id !== cartItemId) return c;
          nextQty = Math.max(1, c.quantity + delta);
          return { ...c, quantity: nextQty };
        }),
      }));
      const client = getSupabaseClient();
      if (client) {
        try {
          await client.from('cart_items').update({ quantity: nextQty }).eq('id', cartItemId);
        } catch {
          // ignore
        }
      }
    },
    []
  );

  const toggleCartItemSelected = useCallback(async (cartItemId: string) => {
    let nextSelected = true;
    setState((prev) => ({
      ...prev,
      cart: prev.cart.map((c) => {
        if (c.id !== cartItemId) return c;
        nextSelected = !c.selected;
        return { ...c, selected: nextSelected };
      }),
    }));
    const client = getSupabaseClient();
    if (client) {
      try {
        await client.from('cart_items').update({ selected: nextSelected }).eq('id', cartItemId);
      } catch {
        // ignore
      }
    }
  }, []);

  const toggleSelectAllCart = useCallback(
    async (selected: boolean) => {
      setState((prev) => ({
        ...prev,
        cart: prev.cart.map((c) => ({ ...c, selected })),
      }));
      const client = getSupabaseClient();
      if (client) {
        try {
          await client
            .from('cart_items')
            .update({ selected })
            .eq('user_id', state.profile.id);
        } catch {
          // ignore
        }
      }
    },
    [state.profile.id]
  );

  const removeCartItems = useCallback(
    async (cartItemIds: string[]) => {
      if (cartItemIds.length === 0) return;
      setState((prev) => ({
        ...prev,
        cart: prev.cart.filter((c) => !cartItemIds.includes(c.id)),
      }));
      showToast('선택한 상품을 장바구니에서 삭제했어요');
      const client = getSupabaseClient();
      if (client) {
        try {
          await client.from('cart_items').delete().in('id', cartItemIds);
        } catch {
          // ignore
        }
      }
    },
    [showToast]
  );

  const openCheckout = useCallback((draft: CheckoutDraft) => {
    setCheckoutDraft(draft);
  }, []);

  const closeCheckout = useCallback(() => {
    setCheckoutDraft(null);
  }, []);

  const placeOrder = useCallback(
    async ({
      paymentMethod,
      recipientName,
      recipientPhone,
      address,
      usePoints,
      couponId,
    }: {
      paymentMethod: string;
      recipientName: string;
      recipientPhone: string;
      address: string;
      usePoints: number;
      couponId?: string;
    }): Promise<Order | null> => {
      if (!checkoutDraft || checkoutDraft.items.length === 0) return null;

      const orderItems: OrderItemSummary[] = [];
      let totalOriginal = 0;
      let totalMemberSubtotal = 0;

      for (const line of checkoutDraft.items) {
        const product = state.products.find((p) => p.id === line.productId);
        if (!product) continue;
        totalOriginal += product.originalPrice * line.quantity;
        totalMemberSubtotal += product.memberPrice * line.quantity;
        orderItems.push({
          productId: product.id,
          productName: product.name,
          optionName: line.optionName,
          quantity: line.quantity,
          unitPrice: product.memberPrice,
          imageUrl: product.imageUrl,
          reviewed: false,
        });
      }

      const appliedCoupon = couponId
        ? state.coupons.find((c) => c.id === couponId)
        : undefined;
      const couponDiscount =
        appliedCoupon && totalMemberSubtotal >= appliedCoupon.minOrderAmount
          ? appliedCoupon.discountAmount
          : 0;

      const baseShipping = totalMemberSubtotal >= 30000 ? 0 : 3000;
      const shippingFee =
        appliedCoupon?.id === 'cp-3' && baseShipping > 0 ? 0 : baseShipping;
      const effectiveCouponDiscount =
        appliedCoupon?.id === 'cp-3' ? 0 : couponDiscount;

      const safePoints = Math.min(
        usePoints,
        state.profile.points,
        Math.max(0, totalMemberSubtotal - effectiveCouponDiscount)
      );
      const finalAmount = Math.max(
        0,
        totalMemberSubtotal - effectiveCouponDiscount - safePoints + shippingFee
      );
      const totalDiscount =
        totalOriginal - totalMemberSubtotal + effectiveCouponDiscount + safePoints;

      const earnedPoints = Math.round(finalAmount * 0.02);
      const today = new Date().toISOString().slice(0, 10);
      const orderNumber = `PW-${today.replace(/-/g, '')}-${Math.floor(
        1000 + Math.random() * 9000
      )}`;

      const newOrder: Order = {
        id: `ord-${Date.now()}`,
        orderNumber,
        items: orderItems,
        totalProductAmount: totalMemberSubtotal,
        discountAmount: totalDiscount,
        shippingFee,
        finalAmount,
        paymentMethod,
        status: '배송완료',
        recipientName,
        recipientPhone,
        address,
        createdAt: today,
      };

      const selectedCartIds = checkoutDraft.fromCart
        ? state.cart.filter((c) => c.selected).map((c) => c.id)
        : [];

      setState((prev) => ({
        ...prev,
        orders: [newOrder, ...prev.orders],
        cart: checkoutDraft.fromCart
          ? prev.cart.filter((c) => !c.selected)
          : prev.cart,
        coupons: appliedCoupon
          ? prev.coupons.filter((c) => c.id !== appliedCoupon.id)
          : prev.coupons,
        profile: {
          ...prev.profile,
          points: prev.profile.points - safePoints + earnedPoints,
          couponsCount: appliedCoupon
            ? Math.max(0, prev.profile.couponsCount - 1)
            : prev.profile.couponsCount,
          totalSpentForTier: prev.profile.totalSpentForTier + finalAmount,
          totalSavedAmount: prev.profile.totalSavedAmount + totalDiscount,
        },
        notifications: [
          {
            id: `noti-${Date.now()}`,
            title: `주문이 완료되었습니다 (${orderNumber})`,
            body: `${orderItems[0]?.productName}${
              orderItems.length > 1 ? ` 외 ${orderItems.length - 1}건` : ''
            } · ${finalAmount.toLocaleString()}원 결제 완료`,
            timeAgo: '방금 전',
            read: false,
          },
          ...prev.notifications,
        ],
      }));

      const client = getSupabaseClient();
      if (client) {
        try {
          await client.from('orders').insert({
            id: newOrder.id,
            user_id: state.profile.id,
            order_number: newOrder.orderNumber,
            items: newOrder.items,
            total_product_amount: newOrder.totalProductAmount,
            discount_amount: newOrder.discountAmount,
            shipping_fee: newOrder.shippingFee,
            final_amount: newOrder.finalAmount,
            payment_method: newOrder.paymentMethod,
            status: newOrder.status,
            recipient_name: newOrder.recipientName,
            recipient_phone: newOrder.recipientPhone,
            address: newOrder.address,
            created_at: newOrder.createdAt,
          });
          if (selectedCartIds.length > 0) {
            await client.from('cart_items').delete().in('id', selectedCartIds);
          }
          await client
            .from('profiles')
            .update({
              points: state.profile.points - safePoints + earnedPoints,
              total_spent_for_tier: state.profile.totalSpentForTier + finalAmount,
              total_saved_amount: state.profile.totalSavedAmount + totalDiscount,
            })
            .eq('id', state.profile.id);
        } catch {
          // keep local persistence
        }
      }

      return newOrder;
    },
    [checkoutDraft, state.products, state.coupons, state.profile, state.cart]
  );

  const openReviewComposer = useCallback((productId: string, orderId?: string) => {
    setReviewTarget({ productId, orderId });
  }, []);

  const closeReviewComposer = useCallback(() => {
    setReviewTarget(null);
  }, []);

  const submitReview = useCallback(
    async ({
      productId,
      orderId,
      rating,
      categoryTag,
      content,
      photoUrls,
    }: {
      productId: string;
      orderId?: string;
      rating: number;
      categoryTag: ReviewCategoryTag;
      content: string;
      photoUrls: string[];
    }) => {
      const product = state.products.find((p) => p.id === productId);
      if (!product) return;
      const today = new Date().toISOString().slice(0, 10);
      const newReview: Review = {
        id: `rev-${Date.now()}`,
        productId,
        productName: product.name,
        authorName: state.profile.nickname,
        isMine: true,
        rating,
        categoryTag,
        content,
        photoUrls,
        createdAt: today,
      };

      const bonusPoints = photoUrls.length > 0 ? 500 : 200;

      setState((prev) => ({
        ...prev,
        reviews: [newReview, ...prev.reviews],
        products: prev.products.map((p) =>
          p.id === productId
            ? {
                ...p,
                reviewCount: p.reviewCount + 1,
                rating: Number(
                  ((p.rating * p.reviewCount + rating) / (p.reviewCount + 1)).toFixed(1)
                ),
              }
            : p
        ),
        orders: prev.orders.map((ord) => {
          if (orderId && ord.id !== orderId) return ord;
          return {
            ...ord,
            items: ord.items.map((item) =>
              item.productId === productId ? { ...item, reviewed: true } : item
            ),
          };
        }),
        profile: {
          ...prev.profile,
          points: prev.profile.points + bonusPoints,
        },
      }));

      showToast(`리뷰 등록 완료! 적립금 +${bonusPoints}P 지급되었어요`);
      setReviewTarget(null);

      const client = getSupabaseClient();
      if (client) {
        try {
          await client.from('reviews').insert({
            id: newReview.id,
            user_id: state.profile.id,
            product_id: newReview.productId,
            product_name: newReview.productName,
            author_name: newReview.authorName,
            is_mine: true,
            rating: newReview.rating,
            category_tag: newReview.categoryTag,
            content: newReview.content,
            photo_urls: newReview.photoUrls,
            created_at: newReview.createdAt,
          });
          await client
            .from('profiles')
            .update({ points: state.profile.points + bonusPoints })
            .eq('id', state.profile.id);
        } catch {
          // ignore
        }
      }
    },
    [state.products, state.profile.nickname, state.profile.id, state.profile.points, showToast]
  );

  const addProductPhoto = useCallback(
    async (productId: string, imageUrl: string) => {
      let updatedGallery: string[] = [];
      setState((prev) => ({
        ...prev,
        products: prev.products.map((p) => {
          if (p.id !== productId) return p;
          updatedGallery = [imageUrl, ...p.galleryUrls];
          return { ...p, galleryUrls: updatedGallery };
        }),
      }));
      showToast('상품 실사용 사진이 갤러리에 등록되었어요');

      const client = getSupabaseClient();
      if (client && updatedGallery.length > 0) {
        try {
          await client
            .from('products')
            .update({ gallery_urls: updatedGallery })
            .eq('id', productId);
        } catch {
          // ignore
        }
      }
    },
    [showToast]
  );

  const updateProfile = useCallback(
    async (patch: Partial<UserProfile>) => {
      setState((prev) => ({
        ...prev,
        profile: { ...prev.profile, ...patch },
      }));
      showToast('프로필 정보가 저장되었어요');

      const client = getSupabaseClient();
      if (client) {
        try {
          await client
            .from('profiles')
            .update({
              ...(patch.nickname !== undefined ? { nickname: patch.nickname } : {}),
              ...(patch.avatarUrl !== undefined ? { avatar_url: patch.avatarUrl } : {}),
              ...(patch.memberVerified !== undefined
                ? { member_verified: patch.memberVerified }
                : {}),
              ...(patch.tier !== undefined ? { tier: patch.tier } : {}),
            })
            .eq('id', state.profile.id);
        } catch {
          // ignore
        }
      }
    },
    [state.profile.id, showToast]
  );

  const completeQuickSignup = useCallback(
    async (nickname?: string) => {
      const nextNick = nickname?.trim() || state.profile.nickname;
      setState((prev) => ({
        ...prev,
        profile: {
          ...prev.profile,
          nickname: nextNick,
          memberVerified: true,
          couponsCount: prev.profile.couponsCount + 1,
          points: prev.profile.points + 1000,
        },
      }));
      setMembershipModalOpen(false);
      showToast('30초 회원 가입 완료! 전 품목 15% 특가 & 1,000P가 적용되었어요');
    },
    [state.profile.nickname, showToast]
  );

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const updateSupabaseConnection = useCallback(
    async (cfg: SupabaseConnectionConfig): Promise<boolean> => {
      saveSupabaseConfig(cfg);
      setSupabaseConfig(cfg);
      if (!cfg.url.trim() || !cfg.anonKey.trim()) {
        setSupabaseConnected(false);
        showToast('로컬 데모 저장 모드로 전환했어요');
        return false;
      }
      const ok = await syncFromSupabase();
      showToast(
        ok
          ? 'Supabase DB & Storage 연동이 완료되었어요'
          : '연결 정보를 확인해주세요 (로컬 폴백으로 동작 중)'
      );
      return ok;
    },
    [syncFromSupabase, showToast]
  );

  const resetDemoData = useCallback(() => {
    const fresh: PersistedState = {
      profile: SEED_PROFILE,
      products: SEED_PRODUCTS,
      cart: SEED_CART_ITEMS,
      wishlistIds: SEED_WISHLIST_IDS,
      reviews: SEED_REVIEWS,
      orders: SEED_ORDERS,
      notifications: SEED_NOTIFICATIONS,
      coupons: SEED_COUPONS,
    };
    setState(fresh);
    showToast('초기 샘플 데이터로 복원했어요');
  }, [showToast]);

  const value = useMemo<PageworkContextValue>(
    () => ({
      activeTab,
      setActiveTab: (tab) => {
        setSelectedProductId(null);
        setActiveTab(tab);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
      selectedProductId,
      openProductDetail,
      closeProductDetail,
      feedCategory,
      setFeedCategory,
      feedSearch,
      setFeedSearch,
      navigateToFeed,
      profile: state.profile,
      products: state.products,
      cart: state.cart,
      wishlistIds: state.wishlistIds,
      reviews: state.reviews,
      orders: state.orders,
      notifications: state.notifications,
      coupons: state.coupons,
      toastMessage,
      showToast,
      membershipModalOpen,
      setMembershipModalOpen,
      checkoutDraft,
      openCheckout,
      closeCheckout,
      reviewTarget,
      openReviewComposer,
      closeReviewComposer,
      supabaseConnected,
      supabaseConfig,
      updateSupabaseConnection,
      toggleWishlist,
      addToCart,
      updateCartQty,
      toggleCartItemSelected,
      toggleSelectAllCart,
      removeCartItems,
      placeOrder,
      submitReview,
      addProductPhoto,
      updateProfile,
      completeQuickSignup,
      markAllNotificationsRead,
      resetDemoData,
    }),
    [
      activeTab,
      selectedProductId,
      openProductDetail,
      closeProductDetail,
      feedCategory,
      feedSearch,
      navigateToFeed,
      state,
      toastMessage,
      showToast,
      membershipModalOpen,
      checkoutDraft,
      openCheckout,
      closeCheckout,
      reviewTarget,
      openReviewComposer,
      closeReviewComposer,
      supabaseConnected,
      supabaseConfig,
      updateSupabaseConnection,
      toggleWishlist,
      addToCart,
      updateCartQty,
      toggleCartItemSelected,
      toggleSelectAllCart,
      removeCartItems,
      placeOrder,
      submitReview,
      addProductPhoto,
      updateProfile,
      completeQuickSignup,
      markAllNotificationsRead,
      resetDemoData,
    ]
  );

  return (
    <PageworkContext.Provider value={value}>{children}</PageworkContext.Provider>
  );
}

export function usePagework() {
  const ctx = useContext(PageworkContext);
  if (!ctx) throw new Error('usePagework must be used within PageworkProvider');
  return ctx;
}
