import {
  addDays,
  assertIndexCard,
  destinations,
  laneView,
  marketSummary,
  pricedLane,
  MIN_MARKET_SAMPLES,
  shanghaiDate,
} from "./rates.ts";
import type { Lane, PriceEntry, Shipment, Snapshot } from "./rates.ts";

export const platformNavigation = [
  { id: "rates", en: "Rates", zh: "运价", ar: "الأسعار" },
  { id: "space-board", en: "Space Board", zh: "舱位板", ar: "لوحة المساحات" },
  { id: "loads", en: "Loads", zh: "货盘", ar: "البضائع" },
  { id: "agents", en: "Agents", zh: "代理", ar: "الوكلاء" },
  { id: "brief", en: "Brief", zh: "市场简报", ar: "النشرة" },
  { id: "guides", en: "Guides", zh: "指南", ar: "الأدلة" },
] as const;

export type IndexEntry = {
  port: (typeof destinations)[number];
  median: number | null;
  weekChange: number | null;
  sampleSize: number | null;
  weeklyMedians: number[];
};

export type Grade = "A" | "B" | "C";
export type SampleRate = {
  kind: "test";
  id: string;
  origin: string;
  destination: string;
  container: string;
  currency: "USD";
  price: number;
  carrier: string;
  grade: Grade;
  validFrom: string;
  validUntil: string;
  updatedAt: string;
};
export type SimulationPreview = { index: IndexEntry[]; rates: SampleRate[] };

export const INDEX_WINDOW_DAYS = 28;
export const DAILY_INDEX_DAYS = 14;
// A day with fewer than this many quotes is drawn as an open dot.
export const DAILY_SAMPLE_NOTE_BELOW = 5;

export type DailyIndexPoint = { date: string; median: number | null; count: number | null };
export type DailyIndexSeries = { port: (typeof destinations)[number]; points: DailyIndexPoint[] };

// Same pool as the live index: publishable market 40HQ quotes (stored as 40HC)
// from every origin, quote date in (end-28, end], outliers dropped.
export function indexWindowMedian(entries: PriceEntry[], destination: string, end: string) {
  const start = addDays(end, 1 - INDEX_WINDOW_DAYS);
  return marketSummary(
    entries
      .filter((e) => {
        const date = shanghaiDate(new Date(e.createdAt));
        return e.tier === "market" && e.container === "40HC" &&
          e.destination === destination && date >= start && date <= end;
      })
      .map((e) => e.price),
  );
}

export function dailySampleIsThin(count: number | null) {
  return count != null && count < DAILY_SAMPLE_NOTE_BELOW;
}

// One segment per pair of neighbouring days that both have a median.
// A missing day breaks the line. A thin sample makes the touching segments dashed.
export function dailyLineSegments(points: DailyIndexPoint[]) {
  const segments: { from: number; to: number; dashed: boolean }[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const left = points[i];
    const right = points[i + 1];
    if (left.median == null || right.median == null) continue;
    segments.push({
      from: i,
      to: i + 1,
      dashed: dailySampleIsThin(left.count) || dailySampleIsThin(right.count),
    });
  }
  return segments;
}

// Per destination: one rolling 28-day median for each of the last 14 days,
// oldest first. Today is the same reading as liveIndex.
export function dailyIndex(entries: PriceEntry[], today: string, days = DAILY_INDEX_DAYS): DailyIndexSeries[] {
  const dates = Array.from({ length: days }, (_, index) => addDays(today, index - (days - 1)));
  return destinations.map((port) => ({
    port,
    points: dates.map((date) => {
      const summary = indexWindowMedian(entries, port.id, date);
      return { date, median: summary?.median ?? null, count: summary?.count ?? null };
    }),
  }));
}

// Per destination: market quotes for 40HQ (stored as 40HC) from every China
// origin, dated in the last 28 days, outliers dropped. Week on week compares
// today's daily reading with the reading 7 days earlier.
export function liveIndex(entries: PriceEntry[], today: string): IndexEntry[] {
  return destinations.map((port) => {
    assertIndexCard(port);
    const current = indexWindowMedian(entries, port.id, today);
    const previous = indexWindowMedian(entries, port.id, addDays(today, -7));
    return {
      port,
      median: current?.median ?? null,
      weekChange: current && previous
        ? Math.round(((current.median - previous.median) / previous.median) * 1000) / 10
        : null,
      sampleSize: current?.count ?? null,
      weeklyMedians: [],
    };
  });
}

export type LatestQuote = {
  id: number;
  origin: string;
  destination: string;
  container: string;
  price: number;
  carrier: string;
  date: string;
};
export const LATEST_LIMIT = 6;

// The quotes most recently added to the price table, newest first.
export function latestQuotes(entries: PriceEntry[], today: string): LatestQuote[] {
  const since = addDays(today, -INDEX_WINDOW_DAYS);
  return entries
    .filter((e) => e.tier !== "internal" && shanghaiDate(new Date(e.createdAt)) >= since)
    .sort((a, b) =>
      (b.addedAt ?? b.createdAt).localeCompare(a.addedAt ?? a.createdAt) || b.id - a.id)
    .slice(0, LATEST_LIMIT)
    .map((e) => ({
      id: e.id,
      origin: e.origin,
      destination: e.destination,
      container: e.container === "40HC" ? "40HQ" : e.container,
      price: e.price,
      carrier: e.carrier ?? "",
      date: shanghaiDate(new Date(e.createdAt)),
    }));
}

export type Rating = "excellent" | "good";
export const EXCELLENT_DISCOUNT = 0.1;

// One row per destination: the shipment's origin when it has a current price,
// otherwise the origin with a live offer or the most market samples.
// Every priced row is rated good; it is excellent when its price is at least
// 10% below the median of all origins' prices for that destination and equipment.
function rate(price: number | undefined, benchmark: number | undefined): Rating | null {
  if (price === undefined) return null;
  return benchmark !== undefined && price <= benchmark * (1 - EXCELLENT_DISCOUNT) ? "excellent" : "good";
}

export function publicRateRows(snapshot: Snapshot, shipment: Shipment) {
  const live = (lane: Lane | undefined) =>
    lane?.offer && lane.offer.validUntil >= snapshot.today ? lane.offer : undefined;
  const price = (lane: Lane | undefined) => live(lane)?.low ?? lane?.market?.median;
  const benchmark = (destination: string, equipment: string) => {
    const prices = Object.entries(snapshot.lanes)
      .filter(([key]) => key.split("|")[1] === destination && key.split("|")[2] === equipment)
      .flatMap(([, lane]) => price(lane) ?? [])
      .sort((a, b) => a - b);
    if (prices.length < 2) return undefined;
    const middle = Math.floor(prices.length / 2);
    return prices.length % 2 ? prices[middle] : (prices[middle - 1] + prices[middle]) / 2;
  };
  return destinations.map((destination) => {
    const { equipment } = laneView(snapshot, { ...shipment, destination: destination.id });
    const { origin, lane } = pricedLane(snapshot, { ...shipment, destination: destination.id });
    const offer = lane?.offer;
    const market = lane?.market;
    return {
      origin,
      destination: destination.id,
      equipment,
      offer: offer && offer.validUntil >= snapshot.today
        ? { low: offer.low, high: offer.high, validUntil: offer.validUntil }
        : null,
      market: market && market.count >= MIN_MARKET_SAMPLES
        ? { median: market.median, count: market.count }
        : null,
      carriers: lane?.details?.carriers ?? [],
      rating: rate(price(lane), benchmark(destination.id, equipment)),
    };
  });
}
