import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { MdInfoOutline, MdWaterDrop } from "react-icons/md";
import { Link } from "@/i18n/navigation";
import Breadcrumb from "@/components/common/Breadcrumb";
import { buildMetadata, jsonLdHtml } from "@/lib/seo";
import QuoteRequestForm from "../../components/quote/QuoteRequestForm";

/**
 * Fermerlər üçün dövlət güzəştləri (AKİA / Aqrar Subsidiya Şurası).
 * Faizlər 2026-cı il sentyabr qərarlarına və Nazirliyin açıqlamalarına əsaslanır —
 * dəyişəndə locales/*.json-da "subsidies" bölməsini yeniləyin.
 */
const RATES = [
  { key: "solar", href: "/solar-energy" },
  { key: "artesian", href: "/solar-energy" },
  { key: "drip", href: "/smart-irrigation" },
  { key: "sprinkler", href: "/smart-irrigation" },
] as const;
const STEPS = ["choose", "pay", "state", "credit"] as const;
const DOCS_FARMER = ["id", "land", "map", "payment", "ektis"] as const;
const DOCS_ELCAR = ["contract", "spec", "warranty", "customs"] as const;
const CROP = ["wheat", "cotton"] as const;
const FAQ = ["who", "when", "price", "both"] as const;
const SOURCES = [
  {
    key: "azertag",
    href: "https://azertag.az/xeber/texnika_suvarma_ve_yasil_enerjiye_guzestler_artirilir-4401173",
  },
  {
    key: "artesian",
    href: "https://azertag.az/xeber/nazir_gelen_ilden_artezian_quyularinda_gunes_panellerinin_qurulmasina_50_faiz_guzest_tetbiq_edilecek-4449978",
  },
  { key: "akia", href: "https://akia.gov.az/az/content/251.html" },
  { key: "docs", href: "https://akia.gov.az/az/content/60.html" },
  { key: "banks", href: "https://akia.gov.az/az/content/311.html" },
] as const;

const h2 = "mt-12 text-2xl md:text-3xl font-black text-title dark:text-primary-foreground";
const muted = "text-sm text-[#00000099] dark:text-secondary-foreground";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "subsidies.seo" });
  return buildMetadata({
    title: t("title"),
    description: t("description"),
    locale,
    path: "/agriculture/subsidies",
    withLanguages: true,
  });
}

const Page = async () => {
  const t = await getTranslations("subsidies");
  const tAgri = await getTranslations("agriculture");

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.map((key) => ({
      "@type": "Question",
      name: t(`faq.${key}.q`),
      acceptedAnswer: { "@type": "Answer", text: t(`faq.${key}.a`) },
    })),
  };

  return (
    <section className="container max-lg:max-w-[90%] mt-20 mb-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdHtml(faqJsonLd) }}
      />
      <Breadcrumb
        items={[
          { label: "Elcar", href: "/" },
          { label: tAgri("title"), href: "/agriculture" },
          { label: t("title") },
        ]}
      />
      <h1 className="text-3xl md:text-5xl text-title font-extrabold mt-4 leading-tight dark:text-primary-foreground">
        {t("title")}
      </h1>
      <p className="mt-4 max-w-3xl text-subtitle text-sm md:text-base dark:text-secondary-foreground">
        {t("subtitle")}
      </p>

      <div className="mt-6 flex gap-3 max-w-4xl border-l-4 border-elcar bg-elcar-opacity p-4 dark:bg-popover">
        <MdInfoOutline className="w-5 h-5 shrink-0 mt-0.5 text-elcar dark:text-primary-foreground" />
        <div className="text-sm text-subtitle dark:text-secondary-foreground">
          <p className="font-bold">{t("updated")}</p>
          <p className="mt-1">{t("notice")}</p>
        </div>
      </div>

      <h2 className={h2}>{t("rates-title")}</h2>
      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b-2 text-title dark:text-primary-foreground dark:border-secondary-foreground">
              <th className="py-3 pr-4 font-black">{t("rates-head.item")}</th>
              <th className="py-3 pr-4 font-black">{t("rates-head.rate")}</th>
              <th className="py-3 pr-4 font-black">{t("rates-head.status")}</th>
              <th className="py-3 font-black">{t("rates-head.product")}</th>
            </tr>
          </thead>
          <tbody>
            {RATES.map(({ key, href }) => (
              <tr key={key} className="border-b dark:border-secondary-foreground">
                <td className="py-3 pr-4 text-subtitle dark:text-secondary-foreground">
                  {t(`rates.${key}.item`)}
                </td>
                <td className="py-3 pr-4 font-black text-elcar dark:text-primary-foreground whitespace-nowrap">
                  {t(`rates.${key}.rate`)}
                </td>
                <td className="py-3 pr-4 text-subtitle dark:text-secondary-foreground">
                  {t(`rates.${key}.status`)}
                </td>
                <td className="py-3">
                  <Link href={href} className="font-bold text-elcar underline dark:text-primary-foreground">
                    {t("view-products")}
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-12 border p-6 md:p-8 dark:border-secondary-foreground">
        <MdWaterDrop className="w-8 h-8 text-elcar dark:text-primary-foreground" />
        <h2 className="mt-3 text-xl md:text-2xl font-black text-title dark:text-primary-foreground">
          {t("artesian-title")}
        </h2>
        <p className="mt-3 max-w-3xl text-sm md:text-base text-subtitle dark:text-secondary-foreground">
          {t("artesian-text")}
        </p>
        <p className={`mt-2 max-w-3xl ${muted}`}>{t("artesian-note")}</p>
        <a
          href="#quote"
          className="inline-block mt-5 bg-elcar px-6 py-3 font-bold text-white hover:opacity-90 transition-opacity"
        >
          {t("artesian-cta")}
        </a>
      </div>

      <h2 className={h2}>{t("steps-title")}</h2>
      <ol className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
        {STEPS.map((key, i) => (
          <li key={key} className="border p-6 dark:border-secondary-foreground">
            <span className="text-3xl font-black text-elcar dark:text-primary-foreground">{i + 1}</span>
            <h3 className="mt-2 text-lg font-black text-title dark:text-primary-foreground">
              {t(`steps.${key}.title`)}
            </h3>
            <p className={`mt-2 ${muted}`}>{t(`steps.${key}.text`)}</p>
          </li>
        ))}
      </ol>

      <h2 className={h2}>{t("docs-title")}</h2>
      <div className="grid md:grid-cols-2 gap-6 mt-6">
        <div>
          <h3 className="font-black text-title dark:text-primary-foreground">{t("docs-farmer-title")}</h3>
          <ul className="mt-2 list-disc pl-5 space-y-1 text-sm text-subtitle dark:text-secondary-foreground">
            {DOCS_FARMER.map((key) => (
              <li key={key}>{t(`docs-farmer.${key}`)}</li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="font-black text-title dark:text-primary-foreground">{t("docs-elcar-title")}</h3>
          <ul className="mt-2 list-disc pl-5 space-y-1 text-sm text-subtitle dark:text-secondary-foreground">
            {DOCS_ELCAR.map((key) => (
              <li key={key}>{t(`docs-elcar.${key}`)}</li>
            ))}
          </ul>
        </div>
      </div>
      <p className={`mt-3 ${muted}`}>{t("docs-note")}</p>

      <div className="grid md:grid-cols-2 gap-6 mt-12">
        <div className="bg-elcar-opacity p-6 dark:bg-popover">
          <h2 className="text-xl font-black text-title dark:text-primary-foreground">{t("crop-title")}</h2>
          <p className="mt-2 text-sm text-subtitle dark:text-secondary-foreground">{t("crop-text")}</p>
          <ul className="mt-3 list-disc pl-5 space-y-1 text-sm text-subtitle dark:text-secondary-foreground">
            {CROP.map((key) => (
              <li key={key}>{t(`crop.${key}`)}</li>
            ))}
          </ul>
        </div>
        <div className="bg-elcar-opacity p-6 dark:bg-popover">
          <h2 className="text-xl font-black text-title dark:text-primary-foreground">{t("other-title")}</h2>
          <p className="mt-2 text-sm text-subtitle dark:text-secondary-foreground">{t("other-text")}</p>
          <div className="mt-3 flex gap-4 text-sm font-bold">
            <Link href="/wind-energy" className="text-elcar underline dark:text-primary-foreground">
              {t("other-wind")}
            </Link>
            <Link href="/energy-storage" className="text-elcar underline dark:text-primary-foreground">
              {t("other-storage")}
            </Link>
          </div>
        </div>
      </div>

      <h2 className={h2}>{t("faq-title")}</h2>
      <div className="mt-6 space-y-3 max-w-4xl">
        {FAQ.map((key) => (
          <details key={key} className="border p-4 dark:border-secondary-foreground">
            <summary className="cursor-pointer font-bold text-title dark:text-primary-foreground">
              {t(`faq.${key}.q`)}
            </summary>
            <p className={`mt-2 ${muted}`}>{t(`faq.${key}.a`)}</p>
          </details>
        ))}
      </div>

      <h2 className={h2}>{t("sources-title")}</h2>
      <ul className="mt-4 list-disc pl-5 space-y-1 text-sm">
        {SOURCES.map(({ key, href }) => (
          <li key={key}>
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="text-elcar underline dark:text-primary-foreground"
            >
              {t(`sources.${key}`)}
            </a>
          </li>
        ))}
      </ul>

      <div id="quote" className="mt-12 scroll-mt-24">
        <QuoteRequestForm defaultObject="business" />
      </div>
    </section>
  );
};

export default Page;
