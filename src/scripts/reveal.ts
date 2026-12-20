// Section entrances. A section below the fold is marked "pending" (hidden by CSS) and
// switched to "shown" once, when its top enters the lower 85% of the window. Sections
// already on screen are left alone, so nothing flashes, and without this script nothing
// is hidden at all.
const sections = document.querySelectorAll<HTMLElement>("[data-reveal]");

const observer = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      (entry.target as HTMLElement).dataset.reveal = "shown";
      observer.unobserve(entry.target);
    }
  },
  { rootMargin: "0px 0px -15% 0px" },
);

for (const section of sections) {
  if (section.getBoundingClientRect().top < window.innerHeight * 0.85) continue;
  section.dataset.reveal = "pending";
  observer.observe(section);
}
