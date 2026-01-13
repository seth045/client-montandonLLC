(function () {
  // Year
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Mobile nav
  const toggle = document.querySelector("[data-nav-toggle]");
  const menu = document.querySelector("[data-nav-menu]");
  if (toggle && menu) {
    toggle.addEventListener("click", () => {
      const open = menu.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
    });

    menu.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        menu.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });

    document.addEventListener("click", (e) => {
      if (!menu.classList.contains("is-open")) return;
      const inside = menu.contains(e.target) || toggle.contains(e.target);
      if (!inside) {
        menu.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  // Reveal on scroll
  const revealEls = document.querySelectorAll("[data-reveal]");
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("revealed");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14 }
  );
  revealEls.forEach((el) => io.observe(el));

  // Snow request form -> mailto
  const form = document.getElementById("snowForm");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = new FormData(form);

      const name = String(data.get("name") || "").trim();
      const phone = String(data.get("phone") || "").trim();
      const location = String(data.get("location") || "").trim();
      const notes = String(data.get("notes") || "").trim();

      if (!name || !phone || !location) {
        alert("Please fill in Name, Phone, and Address/Location.");
        return;
      }

      const to = "montandonwreckerllc@gmail.com";
      const subject = encodeURIComponent(`Snow Removal Request — ${name}`);
      const body = encodeURIComponent(
        [
          "Snow removal request from website:",
          "",
          `Name: ${name}`,
          `Phone: ${phone}`,
          `Location: ${location}`,
          `Notes: ${notes || "—"}`,
          "",
          "Sent from the website (GitHub Pages).",
        ].join("\n")
      );

      window.location.href = `mailto:${to}?subject=${subject}&body=${body}`;
    });
  }

// Click-to-reveal phone (copies number), click again to call
document.querySelectorAll(".phoneBtn").forEach((btn) => {
  let resetTimer = null;

  btn.addEventListener("click", async () => {
    const label = btn.dataset.label || btn.textContent.trim();
    const phone = btn.dataset.phone || "";
    const tel = btn.dataset.tel || "";

    const isRevealed = btn.classList.contains("phoneBtn--revealed");

    // If already revealed: initiate call
    if (isRevealed) {
      if (tel) window.location.href = `tel:${tel}`;
      return;
    }

    // First click: reveal + copy
    btn.classList.add("phoneBtn--revealed");
    btn.textContent = phone || label;

    // Copy to clipboard when possible
    try {
      if (phone && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(phone);
      }
    } catch (_) {
      // ignore (some browsers block clipboard without HTTPS/user gesture)
    }

    // Auto-reset back to label after a moment
    clearTimeout(resetTimer);
    resetTimer = setTimeout(() => {
      btn.classList.remove("phoneBtn--revealed");
      btn.textContent = label;
    }, 4500);
  });
});

// Share My Location (copies a Google Maps link)
const shareBtn = document.getElementById("shareLocationBtn");
const locResult = document.getElementById("locResult");
const locLink = document.getElementById("locLink");

if (shareBtn) {
  shareBtn.addEventListener("click", () => {
    if (!navigator.geolocation) {
      alert("Location sharing isn't supported on this device. Call and tell us your nearest landmark.");
      return;
    }

    shareBtn.textContent = "Getting location…";

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        const url = `https://www.google.com/maps?q=${latitude},${longitude}`;

        try {
          if (navigator.clipboard?.writeText) {
            await navigator.clipboard.writeText(url);
          }
        } catch (_) {}

        if (locLink && locResult) {
          locLink.href = url;
          locResult.style.display = "";
        }

        shareBtn.textContent = "Share My Location";
      },
      () => {
        shareBtn.textContent = "Share My Location";
        alert("Couldn’t get your location. Try again, or call and tell us your nearest address/landmark.");
      },
      { enableHighAccuracy: true, timeout: 9000 }
    );
  });
}



})();

