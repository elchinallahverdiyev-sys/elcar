import { permanentRedirect } from "next/navigation";
import { productPath } from "@/config/sections";

/**
 * Səhifə başqa dilin slug-u ilə açılıbsa (dil dəyişdiricisi, köhnə link),
 * API məhsulu yenə tapır — burada həmin dilin öz linkinə yönləndirilir.
 */
export const redirectToLocalizedSlug = (
  locale: string,
  basePath: string,
  id: string,
  slug?: string
) => {
  if (slug && decodeURIComponent(id) !== slug) {
    permanentRedirect(`/${locale}${basePath}/${slug}`);
  }
};

/**
 * Məhsul başqa bölmənin ünvanı ilə açılıbsa (məs. lazer məhsulu
 * /charging-stations/... altında), onun öz bölməsinə yönləndirilir.
 */
export const redirectToProductSection = (
  locale: string,
  basePath: string,
  section?: string,
  slug?: string
) => {
  if (!section || !slug) return;
  const expected = productPath(section, slug);
  if (!expected.startsWith(`${basePath}/`)) {
    permanentRedirect(`/${locale}${expected}`);
  }
};
