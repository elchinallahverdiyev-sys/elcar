import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import type { IconType } from "react-icons";
import {
  MdAcUnit,
  MdEgg,
  MdLocalFlorist,
  MdOutlineGrass,
  MdOutlinePets,
  MdOutlinePrecisionManufacturing,
  MdPowerOff,
  MdSetMeal,
  MdWaterDrop,
} from "react-icons/md";
import { Link } from "@/i18n/navigation";
import Breadcrumb from "@/components/common/Breadcrumb";
import { buildMetadata } from "@/lib/seo";
import QuoteRequestForm from "../components/quote/QuoteRequestForm";

/** Kənd təsərrüfatında günəş enerjisinin işləndiyi sahələr */
const AREAS: [string, IconType][] = [
  ["irrigation", MdWaterDrop],
  ["greenhouse", MdLocalFlorist],
  ["cold-storage", MdAcUnit],
  ["livestock", MdOutlinePets],
  ["poultry", MdEgg],
  ["fish", MdSetMeal],
  ["off-grid", MdPowerOff],
  ["agrivoltaics", MdOutlineGrass],
  ["processing", MdOutlinePrecisionManufacturing],
];
const REASONS = ["season", "remote", "fuel"] as const;
const NEEDS = ["location", "loads", "hours", "grid"] as const;
const PRODUCTS = [
  { key: "solar", href: "/solar-energy" },
  { key: "inverters", href: "/inverters" },
  { key: "storage", href: "/energy-storage" },
  { key: "irrigation", href: "/smart-irrigation" },
] as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "agriculture.seo" });
  return buildMetadata({
    title: t("title"),
    description: t("description"),
    locale,
    path: "/agriculture",
    withLanguages: true,
  });
}

const Page = async () => {
  const t = await getTranslations("agriculture");
  const tSub = await getTranslations("subsidies");

  return (
    <section className="container max-lg:max-w-[90%] mt-20 mb-10">
      <Breadcrumb items={[{ label: "Elcar", href: "/" }, { label: t("title") }]} />
      <h1 className="text-3xl md:text-5xl text-title font-extrabold mt-4 leading-tight dark:text-primary-foreground">
        {t("title")}
      </h1>
      <p className="mt-4 max-w-3xl text-subtitle text-sm md:text-base dark:text-secondary-foreground">
        {t("subtitle")}
      </p>

      <Link
        href="/agriculture/subsidies"
        className="mt-6 flex flex-wrap items-center justify-between gap-3 max-w-4xl border-l-4 border-elcar bg-elcar-opacity p-4 hover:opacity-90 transition-opacity dark:bg-popover"
      >
        <span className="font-black text-title dark:text-primary-foreground">
          {tSub("agri-banner")}
        </span>
        <span className="text-sm font-bold text-elcar underline dark:text-primary-foreground">
          {tSub("agri-banner-link")} →
        </span>
      </Link>

      <h2 className="mt-12 text-2xl md:text-3xl font-black text-title dark:text-primary-foreground">
        {t("areas-title")}
      </h2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
        {AREAS.map(([key, Icon]) => (
          <div key={key} className="border p-6 dark:border-secondary-foreground">
            <Icon className="w-8 h-8 text-elcar dark:text-primary-foreground" />
            <h3 className="mt-3 text-lg font-black text-title dark:text-primary-foreground">
              {t(`areas.${key}.title`)}
            </h3>
            <p className="mt-2 text-sm text-[#00000099] dark:text-secondary-foreground">
              {t(`areas.${key}.text`)}
            </p>
          </div>
        ))}
      </div>

      <h2 className="mt-12 text-2xl md:text-3xl font-black text-title dark:text-primary-foreground">
        {t("reasons-title")}
      </h2>
      <div className="grid md:grid-cols-3 gap-6 mt-6">
        {REASONS.map((key) => (
          <div key={key}>
            <h3 className="font-black text-title dark:text-primary-foreground">
              {t(`reasons.${key}.title`)}
            </h3>
            <p className="mt-1 text-sm text-[#00000099] dark:text-secondary-foreground">
              {t(`reasons.${key}.text`)}
            </p>
          </div>
        ))}
      </div>

      <h2 className="mt-12 text-2xl md:text-3xl font-black text-title dark:text-primary-foreground">
        {t("products-title")}
      </h2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
        {PRODUCTS.map(({ key, href }) => (
          <Link
            key={key}
            href={href}
            className="border p-6 hover:border-transparent hover:shadow-2xl transition-all duration-300 dark:border-secondary-foreground dark:hover:shadow-md dark:hover:shadow-primary-foreground"
          >
            <h3 className="text-lg font-black text-title dark:text-primary-foreground">
              {t(`products.${key}.title`)}
            </h3>
            <p className="mt-2 text-sm text-[#00000099] dark:text-secondary-foreground">
              {t(`products.${key}.text`)}
            </p>
          </Link>
        ))}
      </div>

      <div className="mt-12 bg-elcar-opacity p-6 dark:bg-popover">
        <h2 className="text-xl font-black text-title dark:text-primary-foreground">
          {t("needs-title")}
        </h2>
        <ul className="mt-3 list-disc pl-5 space-y-1 max-w-3xl text-sm text-subtitle dark:text-secondary-foreground">
          {NEEDS.map((key) => (
            <li key={key}>{t(`needs.${key}`)}</li>
          ))}
        </ul>
        <p className="mt-3 max-w-3xl text-sm text-subtitle dark:text-secondary-foreground">
          {t("needs-note")}
        </p>
      </div>

      <div className="mt-12">
        <QuoteRequestForm defaultObject="industry" />
      </div>
    </section>
  );
};

export default Page;
