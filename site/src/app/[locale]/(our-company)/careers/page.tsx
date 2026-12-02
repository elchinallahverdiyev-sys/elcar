import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { FaWhatsapp } from "react-icons/fa";
import { MdOutlineEmail } from "react-icons/md";
import Breadcrumb from "@/components/common/Breadcrumb";
import { buildMetadata } from "@/lib/seo";
import { CONTACT } from "@/config/site";
import { buildWhatsAppHref } from "@/lib/whatsapp";

/**
 * Vakansiyalar. Vakansiya əlavə etmək və ya bağlamaq üçün bu siyahını və
 * locales/*.json-dakı "careers.jobs.<key>" mətnlərini dəyişin.
 */
const JOBS = ["electrician", "sales", "renewable"] as const;
const LIST_ITEMS = 4;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "careers.seo" });
  return buildMetadata({
    title: t("title"),
    description: t("description"),
    locale,
    path: "/careers",
    withLanguages: true,
  });
}

const Page = async () => {
  const t = await getTranslations("careers");

  const list = (job: string, kind: "duties" | "requirements") =>
    Array.from({ length: LIST_ITEMS }, (_, i) => `jobs.${job}.${kind}.${i}`).filter((key) =>
      t.has(key)
    );

  return (
    <section className="container max-lg:max-w-[90%] mt-20 mb-10">
      <Breadcrumb items={[{ label: "Elcar", href: "/" }, { label: t("title") }]} />
      <h1 className="text-3xl md:text-5xl text-title font-extrabold mt-4 leading-tight dark:text-primary-foreground">
        {t("title")}
      </h1>
      <p className="mt-4 max-w-3xl text-subtitle text-sm md:text-base dark:text-secondary-foreground">
        {t("subtitle")}
      </p>

      <div className="mt-10 grid lg:grid-cols-3 gap-6">
        {JOBS.map((job) => {
          const title = t(`jobs.${job}.title`);
          return (
            <article
              key={job}
              id={job}
              className="flex flex-col border p-6 dark:border-secondary-foreground"
            >
              <h2 className="text-2xl font-black text-title dark:text-primary-foreground">
                {title}
              </h2>
              <p className="mt-1 text-sm font-bold text-elcar dark:text-primary-foreground">
                {t("location")}
              </p>
              <p className="mt-3 text-sm text-subtitle dark:text-secondary-foreground">
                {t(`jobs.${job}.summary`)}
              </p>

              {(["duties", "requirements"] as const).map((kind) => (
                <div key={kind} className="mt-5">
                  <h3 className="font-black text-title dark:text-primary-foreground">
                    {t(kind)}
                  </h3>
                  <ul className="mt-2 list-disc pl-5 space-y-1 text-sm text-[#00000099] dark:text-secondary-foreground">
                    {list(job, kind).map((key) => (
                      <li key={key}>{t(key)}</li>
                    ))}
                  </ul>
                </div>
              ))}

              <a
                href={buildWhatsAppHref(t("whatsapp-message", { job: title }))}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 self-start inline-flex items-center gap-2 rounded-3xl bg-[#25D366] px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90"
              >
                <FaWhatsapp className="w-5 h-5" />
                {t("apply")}
              </a>
            </article>
          );
        })}
      </div>

      <div className="mt-12 bg-elcar-opacity p-6 dark:bg-popover">
        <h2 className="text-xl font-black text-title dark:text-primary-foreground">
          {t("how-title")}
        </h2>
        <p className="mt-2 max-w-3xl text-sm text-subtitle dark:text-secondary-foreground">
          {t("how-text")}
        </p>
        <a
          href={`mailto:${CONTACT.email}?subject=${encodeURIComponent(t("email-subject"))}`}
          className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-elcar hover:underline dark:text-primary-foreground"
        >
          <MdOutlineEmail className="w-5 h-5" />
          {CONTACT.email}
        </a>
      </div>
    </section>
  );
};

export default Page;
