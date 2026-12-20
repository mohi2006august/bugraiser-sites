// Section entrances. A section that starts below the window is marked "pending" (hidden by
// CSS) and switched to "shown" once, when its top rises above 85% of the window's height.
// A section with any part already on screen is left alone, so visible text never
// disappears, and without this script nothing is hidden at all.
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
  if (section.getBoundingClientRect().top < window.innerHeight) continue;
  section.dataset.reveal = "pending";
  observer.observe(section);
}
