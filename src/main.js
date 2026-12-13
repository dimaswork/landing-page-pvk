import "./style.css";
import "./zrv.css";
import "./carousel.css";
import { FullWidthCarousel } from "./carousel.js";

const APP_CONFIG = {
  webhookUrl: "",
  whatsappPhone: "",
  telegramUsername: "",
  source: "pvk-shid-dark-v10",
};

(function () {
  let slidesCount = 6;

  const sectionInviteEl = document.querySelector("#screen-invite");
  if (sectionInviteEl) {
    slidesCount = sectionInviteEl.getAttribute("data-index");
  }

  var track = document.getElementById("screensTrack");
  var screens = Array.prototype.slice.call(
    document.querySelectorAll(".screen"),
  );
  var navBtns = Array.prototype.slice.call(
    document.querySelectorAll(".tele-seg"),
  );
  var branchBtns = Array.prototype.slice.call(
    document.querySelectorAll(".branch-pill"),
  );
  var branchInput = document.getElementById("fBranch");

  function isMobile() {
    return window.innerWidth <= 768;
  }

  function setActiveNav(index) {
    screens.forEach(function (s, i) {
      s.classList.toggle("in-view", i === index);
    });
    navBtns.forEach(function (btn) {
      var nav = btn.getAttribute("data-nav");
      if (index === 0 || index === slidesCount) {
        btn.classList.add("active");
      } else if (index === 1) {
        btn.classList.toggle("active", nav === "rtv");
      } else if (index === 2) {
        btn.classList.toggle("active", nav === "zrv");
      } else if (index === 3) {
        btn.classList.toggle("active", nav === "sbpp");
      } else if (index === 4) {
        btn.classList.toggle("active", nav === "reb");
      } else if (index === 5) {
        btn.classList.toggle("active", nav === "recruiting");
      } else if (index === slidesCount) {
        btn.classList.toggle("active", nav === "invite");
      }
    });
  }

  function goToSlide(index) {
    var target = screens[index];
    if (!target) return;
    if (isMobile()) {
      track.scrollTo({ left: index * track.clientWidth, behavior: "smooth" });
    } else {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    setActiveNav(index);
  }

  function selectBranch(branch) {
    var val = branch || "";
    branchInput.value = val;
    branchBtns.forEach(function (b) {
      b.classList.toggle("selected", b.getAttribute("data-branch") === val);
    });
  }

  document.querySelectorAll("[data-slide]").forEach(function (el) {
    el.addEventListener("click", function (e) {
      e.preventDefault();
      var idx = parseInt(el.getAttribute("data-slide"), 10);
      if (!isNaN(idx)) goToSlide(idx);
    });
  });

  document.querySelectorAll("[data-go-invite]").forEach(function (el) {
    el.addEventListener("click", function () {
      var br = el.getAttribute("data-go-invite");
      if (br) selectBranch(br);
      goToSlide(slidesCount);
    });
  });

  branchBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var val = btn.getAttribute("data-branch");
      selectBranch(branchInput.value === val ? "" : val);
    });
  });

  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.45) {
            var idx = parseInt(entry.target.getAttribute("data-index"), 10);
            if (!isNaN(idx)) setActiveNav(idx);
          }
        });
      },
      { threshold: [0.5] },
    );
    screens.forEach(function (s) {
      observer.observe(s);
    });
  }

  track.addEventListener(
    "scroll",
    function () {
      if (!isMobile()) return;
      var idx = Math.round(track.scrollLeft / Math.max(track.clientWidth, 1));
      setActiveNav(Math.max(0, Math.min(slidesCount, idx)));
    },
    { passive: true },
  );

  // Smooth scroll-driven cinematic parallax on desktop
  var parallaxTicking = false;
  function updateParallax() {
    parallaxTicking = false;
    if (isMobile()) return;
    var vh = window.innerHeight || 900;
    screens.forEach(function (sec) {
      var rect = sec.getBoundingClientRect();
      var progress = (rect.top + rect.height * 0.5 - vh * 0.5) / vh;
      var shift = Math.max(-1, Math.min(1, progress)) * -26;
      var bg = sec.querySelector(".bg-layer");
      if (bg) bg.style.setProperty("--py", shift.toFixed(1) + "px");
    });
  }
  window.addEventListener(
    "scroll",
    function () {
      if (!parallaxTicking) {
        parallaxTicking = true;
        requestAnimationFrame(updateParallax);
      }
    },
    { passive: true },
  );
  updateParallax();

  var azEl = document.getElementById("rtvAzimuth");
  var deg = 172;
  setInterval(function () {
    deg = (deg + 1) % 360;
    if (azEl) azEl.textContent = "АЗИМУТ " + String(deg).padStart(3, "0") + "°";
  }, 950);

  var form = document.getElementById("recruitForm");
  var confirmBox = document.getElementById("confirmBox");
  var waBtn = document.getElementById("waFallbackBtn");
  var resetBtn = document.getElementById("resetFormBtn");

  function setErr(errId, show) {
    var el = document.getElementById(errId);
    if (el) el.classList.toggle("show", show);
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = document.getElementById("fName").value.trim();
    var phoneRaw = document.getElementById("fPhone").value.trim();
    var digits = phoneRaw.replace(/\D/g, "");
    var city = document.getElementById("fCity").value.trim();
    var branch = branchInput.value.trim();
    var healthStatus = document.getElementById("fHealth").value.trim();
    var visitPreview = document.getElementById("fVisit").checked;
    var website = document.getElementById("fWebsite").value.trim();

    var ok = true;
    if (name.length < 2) {
      setErr("errName", true);
      ok = false;
    } else {
      setErr("errName", false);
    }
    if (digits.length < 9 || digits.length > 15) {
      setErr("errPhone", true);
      ok = false;
    } else {
      setErr("errPhone", false);
    }
    if (!ok) return;

    var payload = {
      name: name,
      phone: phoneRaw,
      city: city,
      branch: branch,
      health_status: healthStatus,
      visit_preview: visitPreview,
      website: website,
      source: APP_CONFIG.source,
    };

    if (APP_CONFIG.webhookUrl) {
      var body = JSON.stringify(payload);
      var sent = false;
      if (navigator.sendBeacon) {
        sent = navigator.sendBeacon(
          APP_CONFIG.webhookUrl,
          new Blob([body], { type: "text/plain;charset=utf-8" }),
        );
      }
      if (!sent && window.fetch) {
        fetch(APP_CONFIG.webhookUrl, {
          method: "POST",
          mode: "no-cors",
          keepalive: true,
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: body,
        }).catch(function () {});
      }
    }

    var msgParts = ["Вітаю! Пишу зі сторінки ПвК «Схід».", "Ім'я: " + name];
    if (city) msgParts.push("Місто/область: " + city);
    if (branch) msgParts.push("Напрям: " + branch);
    if (healthStatus) msgParts.push("Стан здоров'я / умови: " + healthStatus);
    if (visitPreview)
      msgParts.push("Хочу спершу подивитися на роботу і поспілкуватися.");
    var waText = encodeURIComponent(msgParts.join("\n"));
    var waUrl = APP_CONFIG.whatsappPhone
      ? "https://wa.me/" +
        APP_CONFIG.whatsappPhone.replace(/\D/g, "") +
        "?text=" +
        waText
      : "https://wa.me/?text=" + waText;

    waBtn.href = waUrl;
    form.style.display = "none";
    confirmBox.classList.add("show");
    if (APP_CONFIG.whatsappPhone) {
      window.open(waUrl, "_blank", "noopener,noreferrer");
    }
  });

  resetBtn.addEventListener("click", function () {
    form.reset();
    selectBranch("");
    confirmBox.classList.remove("show");
    form.style.display = "block";
  });

  // carousel

  const carouselsDelay = 7000; //ms (0 to disable)
  const carouselAnimation = "slide"; // 'slide' | 'fade'
  // Init
  const carouselZrvEl = document.querySelector(".zrv-carouser");
  if (carouselZrvEl) {
    new FullWidthCarousel(carouselZrvEl, {
      effect: carouselAnimation,
      autoplay: carouselsDelay,
    });
  }

  const carouselRtvEl = document.querySelector(".rtv-carouser");
  if (carouselZrvEl) {
    new FullWidthCarousel(carouselRtvEl, {
      effect: carouselAnimation,
      autoplay: carouselsDelay,
    });
  }

  const carouselSbppEl = document.querySelector(".sbpp-carouser");
  if (carouselSbppEl) {
    new FullWidthCarousel(carouselSbppEl, {
      effect: carouselAnimation,
      autoplay: carouselsDelay,
    });
  }

  const carouselZrvHeroEl = document.querySelector(".zrv-hero");
  if (carouselZrvHeroEl) {
    new FullWidthCarousel(carouselZrvHeroEl, {
      effect: carouselAnimation,
      autoplay: carouselsDelay,
    });
  }
})();
