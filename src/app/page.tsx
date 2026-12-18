import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { LandingShell } from "./landing-shell";

const SITE_URL = process.env.NEXT_PUBLIC_APP_URL ?? "https://aswallet.fr";

// JSON-LD structured data — helps Google build rich result cards for the
// brand and the site. Pas de bloc Product/offers : les prix ne sont plus
// publiés sur le site (donnés par le conseiller en rendez-vous).
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}#organization`,
      name: "aswallet",
      url: SITE_URL,
      logo: `${SITE_URL}/icon-512.png`,
      sameAs: [],
      contactPoint: [
        {
          "@type": "ContactPoint",
          email: "contact@aswallet.fr",
          contactType: "customer support",
          areaServed: "FR",
          availableLanguage: ["French"],
        },
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}#website`,
      url: SITE_URL,
      name: "aswallet",
      inLanguage: "fr-FR",
      publisher: { "@id": `${SITE_URL}#organization` },
    },
  ],
};

export default async function HomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) redirect("/dashboard");

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <LandingShell />
    </>
  );
}
