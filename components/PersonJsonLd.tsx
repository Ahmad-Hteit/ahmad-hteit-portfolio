import { profile } from "@/content/profile";
import { siteUrl } from "@/lib/site";

export function PersonJsonLd() {
  const data = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    jobTitle: profile.role,
    url: siteUrl(),
    email: `mailto:${profile.email}`,
    image: profile.photo ? `${siteUrl()}${profile.photo}` : undefined,
    worksFor: { "@type": "Organization", name: profile.now.company },
    address: {
      "@type": "PostalAddress",
      addressLocality: profile.location.city,
      addressCountry: profile.location.countryCode,
    },
    alumniOf: { "@type": "CollegeOrUniversity", name: "Lebanese University" },
    sameAs: [profile.links.github, profile.links.linkedin],
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
