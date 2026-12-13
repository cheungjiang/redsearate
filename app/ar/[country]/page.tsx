import type { Metadata } from "next";
import CountryPage from "../../country-page";
import LanePage from "../../lane-page";
import LaneRedirect from "../../lane-redirect";
import { countries } from "../../../lib/countries";
import { laneDescription, lanePath, laneTitle } from "../../../lib/lanes";
import { getLanePlan } from "../../../lib/lanes.server";
import { extraOriginArNames, origins, PORTS } from "../../../lib/rates";
import { countryDescription, countrySeoTitle, pageMetadata } from "../../../lib/seo";
import { countryData } from "../../../lib/site-data";

type Props = { params: Promise<{ country: string }> };

export const dynamicParams = false;

const uniqueParams = (params: { country: string }[]) =>
  [...new Map(params.map((param) => [param.country, param])).values()];

export async function generateStaticParams() {
  const plan = await getLanePlan();
  return uniqueParams([
    ...countries.map((country) => ({ country: country.slug })),
    ...plan.active.map((lane) => ({ country: lane.slug })),
    ...plan.curated.map((lane) => ({ country: lane.slug })),
    ...plan.retired.map((lane) => ({ country: lane.slug })),
  ]);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = (await params).country;
  const plan = await getLanePlan();
  const lane = plan.active.find((item) => item.slug === slug);
  if (lane) {
    return pageMetadata({
      lang: "ar",
      path: lanePath(lane.slug, "ar"),
      alternates: { en: lanePath(lane.slug, "en"), zh: lanePath(lane.slug, "zh"), ar: lanePath(lane.slug, "ar") },
      title: laneTitle(lane, "ar"),
      description: laneDescription(lane, "ar"),
    });
  }
  const curated = plan.curated.find((item) => item.slug === slug);
  if (curated) {
    return pageMetadata({
      lang: "ar",
      path: lanePath(curated.slug, "ar"),
      alternates: { en: lanePath(curated.slug, "en"), zh: lanePath(curated.slug, "zh"), ar: lanePath(curated.slug, "ar") },
      title: laneTitle(curated, "ar"),
      description: laneDescription(curated, "ar"),
    });
  }
  const retired = plan.retired.find((item) => item.slug === slug);
  if (retired) {
    const country = countries.find((item) => item.destination === retired.destination)!;
    return {
      title: { absolute: "Page moved | RedSeaRate" },
      robots: { index: false, follow: true },
      alternates: { canonical: lanePath(country.slug, "ar") },
    };
  }
  const { country, stats } = countryData(slug);
  return pageMetadata({
    lang: "ar",
    path: `/ar/${country.slug}/`,
    alternates: { en: `/${country.slug}/`, zh: `/zh/${country.slug}/`, ar: `/ar/${country.slug}/` },
    title: countrySeoTitle(country, "ar"),
    description: countryDescription(country, stats, "ar"),
    type: "article",
  });
}

export default async function Page({ params }: Props) {
  const slug = (await params).country;
  const plan = await getLanePlan();
  const lane = plan.active.find((item) => item.slug === slug);
  if (lane) return <LanePage lang="ar" lane={lane} today={plan.today} />;
  const curated = plan.curated.find((item) => item.slug === slug);
  if (curated) return <LanePage lang="ar" lane={curated} today={plan.today} />;
  const retired = plan.retired.find((item) => item.slug === slug);
  if (retired) return <LaneRedirect lang="ar" lane={retired} />;
  const { country, stats, today } = countryData(slug);
  const laneSlugs = Object.fromEntries(
    [...plan.active, ...plan.curated]
      .filter((item) => item.destination === country.destination)
      .map((item) => [item.origin, item.slug]),
  );
  const routeLinks = [...new Map(
    [...plan.active, ...plan.curated]
      .filter((item) => item.destination === country.destination)
      .map((item) => [item.slug, {
        slug: item.slug,
        en: `${item.originEn} to ${item.destEn}`,
        zh: `${item.originZh}到${item.destZh}`,
        ar: `${origins.find((o) => o.id === item.origin)?.ar ?? extraOriginArNames[item.origin] ?? item.originEn} إلى ${PORTS[item.destination as keyof typeof PORTS]?.ar ?? item.destEn}`,
      }]),
  ).values()].sort((a, b) => a.en.localeCompare(b.en));
  return <CountryPage lang="ar" country={country} stats={stats} today={today} laneSlugs={laneSlugs} routeLinks={routeLinks} />;
}
