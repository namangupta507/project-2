const verticalSwiper = new Swiper(".swiper-container", {
  direction: "vertical",
  effect: "fade",
  speed: 400,
  loop: false,
  pagination: {
    el: ".swiper-pagination",
    clickable: true,
    renderBullet: function (index, className) {
      return '<span class="' + className + '">' + (index + 1) + "</span>";
    },
  },
  mousewheel: {
    invert: false,
    forceToAxis: false,
    thresholdDelta: 50,
    sensitivity: 1,
  },
  on: {
    slideChange: function () {
      this.slides.forEach((slide) => {
        let background = slide.querySelector(".background");
        if (background) {
          background.classList.remove("animation");
        }
      });

      let activeSlide = this.slides[this.activeIndex];
      let background = activeSlide.querySelector(".background");

      if (background) {
        background.classList.add("animation");
      }
    },
  },
});

const topSwiper  = new Swiper(".swiper_top", {
  speed: 10000,
  direction: "horizontal",
  loop: true,
  slidesPerView: 5,
  spaceBetween: 20,
  freeMode: true,
  zoom: true,
  keyboard: true,
  pagination: false,
  navigation: false,

  autoplay: {
    delay: 0
  },

  breakpoints: {
    765: {
      slidesPerView: 1
    },
    1000: {
      slidesPerView: 3
    },
    1200: {
      slidesPerView: 5
    }
  },
});
const bottomSwiper  = new Swiper(".swiper_bottom", {
  speed: 10000,
  direction: "horizontal",
  loop: true,
  slidesPerView: 5,
  spaceBetween: 20,
  freeMode: true,
  zoom: true,
  keyboard: true,
  pagination: false,
  navigation: false,

  autoplay: {
    delay: 0,
    reverseDirection: true,
  },

  breakpoints: {
    765: {
      slidesPerView: 1
    },
    1000: {
      slidesPerView: 3
    },
    1200: {
      slidesPerView: 5
    }
  },
});