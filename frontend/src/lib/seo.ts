/** Head tags every page sets: its own title and description, for the tab and for share cards. */
export function pageHead(title: string, description: string) {
  const full = `${title} | FitPartner AI`;
  return {
    meta: [
      { title: full },
      { name: "description", content: description },
      { property: "og:title", content: full },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}
