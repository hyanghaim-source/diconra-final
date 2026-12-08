import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { SupabaseConnectionConfig } from '../types/pagework';

const STORAGE_CFG_KEY = 'pagework_supabase_config_v1';

export function getSavedSupabaseConfig(): SupabaseConnectionConfig {
  const envUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() || '';
  const envKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() || '';
  if (envUrl && envKey) {
    return { url: envUrl, anonKey: envKey };
  }
  try {
    const raw = localStorage.getItem(STORAGE_CFG_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SupabaseConnectionConfig;
      if (parsed.url && parsed.anonKey) {
        return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }
  return { url: '', anonKey: '' };
}

export function saveSupabaseConfig(cfg: SupabaseConnectionConfig): void {
  try {
    if (!cfg.url.trim() || !cfg.anonKey.trim()) {
      localStorage.removeItem(STORAGE_CFG_KEY);
    } else {
      localStorage.setItem(STORAGE_CFG_KEY, JSON.stringify({
        url: cfg.url.trim(),
        anonKey: cfg.anonKey.trim(),
      }));
    }
  } catch {
    // ignore
  }
}

let cachedClient: SupabaseClient | null = null;
let cachedSignature = '';

export function getSupabaseClient(): SupabaseClient | null {
  const cfg = getSavedSupabaseConfig();
  if (!cfg.url || !cfg.anonKey) {
    cachedClient = null;
    cachedSignature = '';
    return null;
  }
  const sig = `${cfg.url}::${cfg.anonKey}`;
  if (cachedClient && cachedSignature === sig) {
    return cachedClient;
  }
  try {
    cachedClient = createClient(cfg.url, cfg.anonKey);
    cachedSignature = sig;
    return cachedClient;
  } catch {
    return null;
  }
}

/**
 * Compresses an image File/Blob via Canvas and uploads it to Supabase Storage
 * bucket `pagework-media` when connected, or returns an optimized JPEG Data URL
 * for instant local persistence fallback.
 */
export async function uploadPageworkMedia(
  fileOrBlob: Blob,
  folder: 'reviews' | 'products' | 'avatars'
): Promise<{ url: string; storageMode: 'supabase' | 'local' }> {
  const dataUrl = await compressImageToDataUrl(fileOrBlob, 1100, 0.84);
  const client = getSupabaseClient();

  if (client) {
    try {
      const res = await fetch(dataUrl);
      const compressedBlob = await res.blob();
      const fileName = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
      const { error } = await client.storage
        .from('pagework-media')
        .upload(fileName, compressedBlob, {
          contentType: 'image/jpeg',
          upsert: true,
        });

      if (!error) {
        const { data: publicData } = client.storage
          .from('pagework-media')
          .getPublicUrl(fileName);
        if (publicData?.publicUrl) {
          return { url: publicData.publicUrl, storageMode: 'supabase' };
        }
      }
    } catch {
      // Fallback to local compressed Data URL seamlessly
    }
  }

  return { url: dataUrl, storageMode: 'local' };
}

export function compressImageToDataUrl(
  blob: Blob,
  maxWidth = 1100,
  quality = 0.84
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const src = reader.result as string;
      const img = new Image();
      img.onload = () => {
        const ratio = img.width > maxWidth ? maxWidth / img.width : 1;
        const w = Math.round(img.width * ratio);
        const h = Math.round(img.height * ratio);
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(src);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => resolve(src);
      img.src = src;
    };
    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(blob);
  });
}

export const SUPABASE_SQL_GUIDE = `-- PAGEWORK Supabase Schema & Storage Bucket
create table if not exists profiles (
  id text primary key,
  nickname text not null,
  avatar_url text default '',
  tier text default 'PAGEWORK VIP',
  member_verified boolean default true,
  coupons_count integer default 3,
  points integer default 2400,
  total_spent_for_tier integer default 248000,
  next_tier_goal integer default 300000,
  total_saved_amount integer default 36800,
  updated_at timestamptz default now()
);

create table if not exists products (
  id text primary key,
  name text not null,
  subtitle text,
  feed_category text not null,
  quick_category text not null,
  badge text,
  original_price integer not null,
  member_price integer not null,
  rating numeric default 4.9,
  review_count integer default 0,
  stock_alert text,
  is_in_house boolean default true,
  is_best_set boolean default false,
  image_url text,
  gallery_urls jsonb default '[]'::jsonb,
  options jsonb default '[]'::jsonb,
  description text,
  specs jsonb default '[]'::jsonb,
  companion_ids jsonb default '[]'::jsonb
);

create table if not exists wishlist_items (
  id text primary key,
  user_id text not null,
  product_id text not null,
  created_at timestamptz default now()
);

create table if not exists cart_items (
  id text primary key,
  user_id text not null,
  product_id text not null,
  option_name text not null,
  quantity integer default 1,
  selected boolean default true,
  created_at timestamptz default now()
);

create table if not exists orders (
  id text primary key,
  user_id text not null,
  order_number text not null,
  items jsonb not null,
  total_product_amount integer not null,
  discount_amount integer default 0,
  shipping_fee integer default 0,
  final_amount integer not null,
  payment_method text not null,
  status text default '배송완료',
  recipient_name text,
  recipient_phone text,
  address text,
  created_at text not null
);

create table if not exists reviews (
  id text primary key,
  user_id text not null,
  product_id text not null,
  product_name text not null,
  author_name text not null,
  is_mine boolean default true,
  rating integer not null,
  category_tag text not null,
  content text not null,
  photo_urls jsonb default '[]'::jsonb,
  created_at text not null
);

-- Storage bucket: pagework-media (public)
insert into storage.buckets (id, name, public)
values ('pagework-media', 'pagework-media', true)
on conflict (id) do nothing;`;
