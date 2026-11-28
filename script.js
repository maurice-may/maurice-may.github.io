// Add an image by copying an object below, then replace every placeholder with your own details.
const portfolio = [
  { title: "Andromeda Galaxy", designation: "M31 · NGC 224", type: "Spiral galaxy", distance: "Approx. 2.5 million light-years", location: "Your imaging location", telescope: "Your telescope", camera: "Your camera", mount: "Your mount", exposure: "8 h 40 min", sessions: "Example: 5 nights · 186 × 180 s", filters: "LRGB", date: "October 2026", description: "A nearby island universe whose light began its journey toward Earth long before our species existed.", image: "assets/andromeda-hero.png", alt: "The Andromeda Galaxy in a field of stars" },
  { title: "Orion Nebula", designation: "M42 · NGC 1976", type: "Emission nebula", distance: "Approx. 1,344 light-years", location: "Your imaging location", telescope: "Your telescope", camera: "Your camera", mount: "Your mount", exposure: "4 h 20 min", sessions: "Example: 3 nights · 86 × 180 s", filters: "HaRGB", date: "January 2026", description: "Replace this placeholder with the story of the first time this stellar nursery emerged from your data.", image: "assets/andromeda-hero.png", alt: "Placeholder for Orion Nebula photograph" },
  { title: "Elephant's Trunk", designation: "IC 1396", type: "Emission nebula", distance: "Approx. 2,400 light-years", location: "Your imaging location", telescope: "Your telescope", camera: "Your camera", mount: "Your mount", exposure: "11 h 15 min", sessions: "Example: 6 nights · 225 × 180 s", filters: "SHO", date: "August 2026", description: "Replace this placeholder with the detail and distance that made this target worth returning to night after night.", image: "assets/andromeda-hero.png", alt: "Placeholder for Elephant's Trunk Nebula photograph" },
  { title: "Rosette Nebula", designation: "NGC 2237", type: "Emission nebula", distance: "Approx. 5,200 light-years", location: "Your imaging location", telescope: "Your telescope", camera: "Your camera", mount: "Your mount", exposure: "7 h 10 min", sessions: "Example: 4 nights · 143 × 180 s", filters: "HaOIII", date: "February 2026", description: "Replace this placeholder with your own account of patiently revealing an otherwise invisible field of light.", image: "assets/andromeda-hero.png", alt: "Placeholder for Rosette Nebula photograph" }
];
const grid = document.querySelector("#gallery-grid"), lightbox = document.querySelector("#lightbox");
let activeIndex = 0;
function renderGallery() { grid.innerHTML = portfolio.map((item, index) => `<button class="gallery-card" type="button" data-index="${index}" aria-label="View details for ${item.title}"><img src="${item.image}" alt="${item.alt}" loading="lazy"><span class="gallery-caption"><p>${item.designation} · ${item.distance}</p><h3>${item.title}</h3></span><span class="view" aria-hidden="true">↗</span></button>`).join(""); }
function showImage(index) { activeIndex = (index + portfolio.length) % portfolio.length; const item = portfolio[activeIndex]; document.querySelector("#lightbox-image").src = item.image; document.querySelector("#lightbox-image").alt = item.alt; document.querySelector("#lightbox-title").textContent = item.title; document.querySelector("#lightbox-designation").textContent = `${item.designation} · ${item.type}`; document.querySelector("#lightbox-description").textContent = item.description; const fields = [["Distance", item.distance], ["Location", item.location], ["Telescope", item.telescope], ["Camera", item.camera], ["Mount", item.mount], ["Integration", item.exposure], ["Data collection", item.sessions], ["Filters", item.filters], ["Captured", item.date]]; document.querySelector("#lightbox-specs").innerHTML = fields.map(([key, value]) => `<div><dt>${key}</dt><dd>${value}</dd></div>`).join(""); }
renderGallery();
grid.addEventListener("click", event => { const card = event.target.closest(".gallery-card"); if (!card) return; showImage(Number(card.dataset.index)); lightbox.showModal(); });
document.querySelector(".lightbox-close").addEventListener("click", () => lightbox.close());
document.querySelector(".previous").addEventListener("click", () => showImage(activeIndex - 1));
document.querySelector(".next").addEventListener("click", () => showImage(activeIndex + 1));
lightbox.addEventListener("click", event => { if (event.target === lightbox) lightbox.close(); });
document.addEventListener("keydown", event => { if (!lightbox.open) return; if (event.key === "ArrowLeft") showImage(activeIndex - 1); if (event.key === "ArrowRight") showImage(activeIndex + 1); });
document.querySelector("#year").textContent = new Date().getFullYear();
const menuButton = document.querySelector(".menu-toggle"), nav = document.querySelector(".site-nav");
menuButton.addEventListener("click", () => { const open = nav.classList.toggle("open"); menuButton.setAttribute("aria-expanded", open); });
nav.addEventListener("click", () => { nav.classList.remove("open"); menuButton.setAttribute("aria-expanded", "false"); });
const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add("visible"); observer.unobserve(entry.target); } }), { threshold: .12 });
document.querySelectorAll(".reveal").forEach(element => observer.observe(element));

const contactForm = document.querySelector("#contact-form");
const formStatus = document.querySelector("#form-status");
contactForm.addEventListener("submit", async event => {
  event.preventDefault();
  formStatus.className = "form-status";
  if (contactForm.action.includes("your-form-id")) {
    formStatus.textContent = "Form submissions are not configured yet. Add a Formspree endpoint to activate this form.";
    formStatus.classList.add("error");
    return;
  }
  const submitButton = contactForm.querySelector("button[type=submit]");
  submitButton.disabled = true;
  submitButton.textContent = "Sending…";
  try {
    const response = await fetch(contactForm.action, { method: "POST", body: new FormData(contactForm), headers: { Accept: "application/json" } });
    if (!response.ok) throw new Error("Submission failed");
    contactForm.reset();
    formStatus.textContent = "Thank you — your message has been sent.";
    formStatus.classList.add("success");
  } catch {
    formStatus.textContent = "Something went wrong. Please try again or contact me through Instagram.";
    formStatus.classList.add("error");
  } finally {
    submitButton.disabled = false;
    submitButton.innerHTML = "Send message <span aria-hidden=\"true\">↗</span>";
  }
});
