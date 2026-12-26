const videos = [
  {
    url: "https://res.cloudinary.com/muwpx3qk/video/upload/v1798290419/2aOboRMEJ0UPvrLanZzQK2krOrSFufG2FfaJrKam.mp4",
    description: "Khuấy NaOH"
  },
  {
    url: "https://res.cloudinary.com/muwpx3qk/video/upload/v1798291450/2aOboRMEFCffEQCsmOOHiA3oPbLRl9RZhiVMpaGe.mp4",
    description: "Đổ khuôn sau khi lượng xà phòng ổn, pha màu vào"
  }
];

function posterFromVideo(url) {
  return url.replace(/\.mp4$/i, ".jpg");
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function videoMarkup(video) {
  const poster = posterFromVideo(video.url);
  const description = escapeHtml(video.description);
  return `
    <figure class="video-card">
      <div class="video-frame">
        <video controls preload="metadata" playsinline poster="${escapeHtml(poster)}">
          <source src="${escapeHtml(video.url)}" type="video/mp4">
        </video>
      </div>
      <figcaption>${description}</figcaption>
    </figure>`;
}

function mountVideos() {
  document.querySelectorAll("[data-video-index]").forEach((slot) => {
    const video = videos[Number(slot.dataset.videoIndex)];
    slot.innerHTML = video
      ? videoMarkup(video)
      : `<div class="placeholder-card"><span>Chưa có video</span><p>Video này chưa được gắn</p></div>`;
  });

  const gallery = document.querySelector("#gallery-videos");
  if (gallery) {
    gallery.innerHTML = videos.map((video) => videoMarkup(video)).join("");
  }
}

function setupLightbox() {
  const lightbox = document.querySelector("#lightbox");
  const image = lightbox.querySelector("img");
  const closeButton = lightbox.querySelector(".lightbox-close");

  function closeLightbox() {
    lightbox.classList.remove("is-open");
    image.removeAttribute("src");
    document.body.style.overflow = "";
  }

  document.querySelectorAll(".zoomable").forEach((button) => {
    button.addEventListener("click", () => {
      image.src = button.dataset.full;
      image.alt = button.dataset.alt || "";
      lightbox.classList.add("is-open");
      document.body.style.overflow = "hidden";
      closeButton.focus();
    });
  });

  closeButton.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) closeLightbox();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && lightbox.classList.contains("is-open")) {
      closeLightbox();
    }
  });
}

function setupReveal() {
  const items = document.querySelectorAll(
    ".reveal, .step, .attempt, .safety-card, .ingredient, .tool, .gallery-item, .section-head"
  );
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  items.forEach((item) => item.classList.add("reveal"));

  if (!("IntersectionObserver" in window) || motion) {
    items.forEach((item) => item.classList.add("is-visible"));
    return;
  }

  document.documentElement.classList.add("reveal-ready");
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.14, rootMargin: "0px 0px -8% 0px" }
  );

  items.forEach((item) => observer.observe(item));
}

function setupNavigation() {
  const navbar = document.querySelector(".site-nav");
  const collapse = document.querySelector(".navbar-collapse");
  const links = [...document.querySelectorAll(".site-nav .nav-link")];

  const setScrolled = () => {
    navbar.classList.toggle("is-scrolled", window.scrollY > 8);
  };
  setScrolled();
  window.addEventListener("scroll", setScrolled, { passive: true });

  links.forEach((link) => {
    link.addEventListener("click", () => {
      const instance = window.bootstrap && window.bootstrap.Collapse.getInstance(collapse);
      if (instance && collapse.classList.contains("show")) instance.hide();
    });
  });

  const sections = links
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if (!("IntersectionObserver" in window)) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((link) => {
          link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
        });
      });
    },
    { rootMargin: "-45% 0px -45% 0px", threshold: 0.01 }
  );

  sections.forEach((section) => observer.observe(section));
}

mountVideos();
setupLightbox();
setupNavigation();
setupReveal();
