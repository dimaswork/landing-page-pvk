export class FullWidthCarousel {
  constructor(el, options = {}) {
    this.el = typeof el === "string" ? document.querySelector(el) : el;
    this.slides = [...this.el.querySelectorAll(".fw-slide")];
    this.dotsWrap = this.el.querySelector(".fw-dots");
    this.index = 0;
    this.locked = false;
    this.timer = null;

    this.effect = options.effect || this.el.dataset.effect || "slide";
    this.autoplay = options.autoplay ?? Number(this.el.dataset.autoplay || 0);
    this.setEffect(this.effect);

    this.buildDots();
    this.bindEvents();
    if (this.autoplay > 0) this.start();
  }

  setEffect(effect) {
    this.effect = effect;
    this.el.dataset.effect = effect;
  }

  buildDots() {
    if (!this.dotsWrap) return;
    this.dotsWrap.innerHTML = "";
    this.dots = this.slides.map((_, i) => {
      const btn = document.createElement("button");
      btn.setAttribute("aria-label", `Slide ${i + 1}`);
      if (i === 0) btn.classList.add("is-active");
      btn.addEventListener("click", () =>
        this.goTo(i, i < this.index ? "prev" : "next"),
      );
      this.dotsWrap.appendChild(btn);
      return btn;
    });
  }

  goTo(nextIndex, dir = "next") {
    const total = this.slides.length;
    const target = (nextIndex + total) % total;
    if (target === this.index || this.locked) return;

    this.locked = true;
    const current = this.slides[this.index];
    const next = this.slides[target];

    this.el.classList.toggle("is-prev", dir === "prev");

    // Position incoming slide cleanly before animating
    if (this.effect === "fade") {
      current.classList.add("is-leaving");
      next.classList.add("is-active");
    } else {
      current.classList.remove("is-active");
      current.classList.add("is-leaving");
      next.classList.add("is-active");
    }

    if (this.dots) {
      this.dots[this.index].classList.remove("is-active");
      this.dots[target].classList.add("is-active");
    }

    const cleanup = () => {
      current.classList.remove("is-active", "is-leaving");
      this.el.classList.remove("is-prev");
      this.index = target;
      this.locked = false;
    };

    next.addEventListener("transitionend", cleanup, { once: true });
    setTimeout(cleanup, 700); // fallback if transitionend doesn't fire
  }

  next() {
    this.goTo(this.index + 1, "next");
  }
  prev() {
    this.goTo(this.index - 1, "prev");
  }

  start() {
    this.stop();
    this.timer = setInterval(() => {
      this.next();
      this.el.classList.add("fw-ready");
    }, this.autoplay);
  }

  stop() {
    if (this.timer) clearInterval(this.timer);
  }

  bindEvents() {
    this.el
      .querySelector(".fw-next")
      ?.addEventListener("click", () => this.next());
    this.el
      .querySelector(".fw-prev")
      ?.addEventListener("click", () => this.prev());

    // Pause on hover
    this.el.addEventListener("mouseenter", () => this.stop());
    this.el.addEventListener(
      "mouseleave",
      () => this.autoplay > 0 && this.start(),
    );

    // Touch swipe support
    let startX = 0;
    this.el.addEventListener(
      "touchstart",
      (e) => {
        startX = e.touches[0].clientX;
      },
      { passive: true },
    );
    this.el.addEventListener("touchend", (e) => {
      const diff = startX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 40) diff > 0 ? this.next() : this.prev();
    });
  }
}
