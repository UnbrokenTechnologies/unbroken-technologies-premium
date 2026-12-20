import { BRAND } from '@/config/brand';

export interface GmbReviewEntry {
  id: string;
  authorName: string;
  rating: number;
  quote: string;
  relativeTime?: string;
  avatarUrl?: string | null;
  reviewUrl?: string | null;
}

export const GMB_PROFILE = {
  businessName: BRAND.name,
  placeId: BRAND.gmb.placeId,
  mapsUrl: BRAND.gmb.mapsUrl,
  writeReviewUrl: BRAND.gmb.writeReviewUrl,
  locationLabel: BRAND.registeredAddress,
} as const;

/**
 * Add verified reviews exported/copied from your Unbroken Technologies
 * Google Business Profile here, or import them via Admin -> CMS -> Collections.
 * Do not add fabricated placeholder reviews.
 */
export const GMB_REVIEWS_DATA: GmbReviewEntry[] = [];
