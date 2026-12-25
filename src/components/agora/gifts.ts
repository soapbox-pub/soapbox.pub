/*
 * Real gifts to Agora campaigns from May 26 to December 24, 2026, in dollars on the day each arrived.
 *
 * Collected on December 25, 2026: every public campaign (kind 33863) on Agora's relays, and every
 * payment its Bitcoin address received after Agora opened, from mempool.space. Hidden campaigns, tests,
 * and Soapbox's own fundraisers are left out, and so are 15 gifts to campaigns that name no country.
 * No addresses or transaction numbers are kept here.
 */

export interface Place {
  name: string;
  lat: number;
  lng: number;
  /** Each gift, oldest first. */
  gifts: number[];
}

/** In the order the globe visits them. */
export const PLACES: Place[] = [
  { name: "Benin", lat: 9.3, lng: 2.3, gifts: [25, 25, 57, 1348, 98, 50, 5, 101, 100, 60, 40, 18, 206, 153, 274, 2259, 101] },
  { name: "Palestine", lat: 31.45, lng: 34.4, gifts: [100, 50, 10, 10, 10, 25, 100, 5, 25, 5, 25, 25, 100, 100, 100, 100, 100, 25, 100, 25, 25, 100, 100, 25, 100, 25, 25, 100, 100, 100, 100, 100, 100, 25, 5, 100, 100, 100, 100, 25, 5, 100, 100, 25, 10, 10, 10, 100, 100, 100, 100, 100, 100, 100, 25, 25, 25, 10, 10, 10, 10, 10, 10, 25, 10, 25, 10, 25, 10, 10, 25, 25, 100, 100, 10, 100, 100, 100, 25, 25, 25, 10, 25, 50, 5, 21, 25, 50, 21, 6, 3003, 45, 110, 105, 6, 20, 10, 25, 10, 5, 5] },
  { name: "Sudan", lat: 15.5, lng: 30.2, gifts: [25, 100, 10] },
  { name: "Kenya", lat: 0.2, lng: 37.9, gifts: [25, 199, 30, 25, 33, 25, 13, 1001, 100, 105, 2, 250, 10, 1000, 1200] },
  { name: "Uganda", lat: 1.3, lng: 32.3, gifts: [25, 1178, 25, 10, 17, 100, 4, 1] },
  { name: "Zimbabwe", lat: -19, lng: 29.8, gifts: [100, 25, 5, 25, 98, 98, 54, 20, 99] },
  { name: "Senegal", lat: 14.5, lng: -14.5, gifts: [10, 11, 8, 12, 37, 84, 5] },
  { name: "Venezuela", lat: 7.5, lng: -66, gifts: [25, 10, 5, 100, 25, 250, 5, 5, 5, 25, 50, 15, 10, 14, 18, 100, 100, 25, 25, 120, 100, 5, 7, 3, 10, 6, 10, 4, 100, 10, 1, 6, 1, 399, 100, 201, 10] },
  { name: "Nicaragua", lat: 12.9, lng: -85.2, gifts: [100, 100, 5, 1, 5, 100, 100, 100, 20, 20, 5] },
  { name: "the United States", lat: 39.5, lng: -98, gifts: [100, 101] },
];

export const GIFT_COUNT = PLACES.reduce((n, p) => n + p.gifts.length, 0);
export const GIFT_TOTAL = PLACES.reduce((n, p) => n + p.gifts.reduce((a, b) => a + b, 0), 0);

/** 5,200 points spread evenly over a sphere. Each bit says whether that point is land (from Natural Earth's public map). */
export const LAND_POINTS = 5200;
export const LAND =
  "AACAgLAEEhJCgkrIABgZAAdiZlLce5t/feVt772dt73yVv7+ztv9eytvZ2Wl3J2VmTNzWu5OyM+5OTE7J+bm3Jycm1Nzem5Ozc25OTknp+bm3Jyak1Nzem5OzcmJOTU3p+ZknIya01MzKk5GzKk5OTEnp+ZUjJyYURNyIkZOzKkZOTkjJ2TEjJiaExMyakZMyegJMTWjpmTUhJiSU1Nyak5MySkoMSWnpGSUlJKSU1JiKkpJySkpNSWlpMAUlJKCUlIqSkpJgSkpJQWlpMCQkJICUlIoCEpJhSEhNQSkpuAQkJoCQlIoCEhNASEoBQSEppAQkBICQlFICAgBASEoBQSEppAQkIIKQlFJCAgJBSEgJRSEgLJQkJIKQkBJKAgBBSGgJBQFgIJQUIAKAkBBKCoABQGgABUEgIJQVIAKAlABKCoABYGoABUUgAJQVIAKClEBKCgCBYSgCBQVgwJSUIQKiEEBKShCBcSggBQUoQJCUAQKCEEBKSgABcSgABQVgAJSUAAKCEERKCgCBYSgABQUgCJQUACKCEERKCgCRaWgABQRgKJQUASKCEARKCICRSGgCBQRgSJQRASKAlARKCICRaCICBQBoSJQBASKghARKAICRaAICBQBoSJQBASKgBERKAJCRaAICBQBISJQBASKABEQKABCRKAACAAAAiBAAAQAAIEQIAAGAIBACAAAAgAAAAAAAIEAAAAEAAAACAAAAgAAAAAEAAEAAAAEAAAAAAAAAgAAAAgAAAAAAAAEAAAAEAAAAAAAAAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=";
