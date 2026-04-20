document.addEventListener("DOMContentLoaded", function () {

    const carouselSlider = new Swiper(
        ".creative-carousal--hero .carousel-slider",
        {
            slidesPerView: 1,        // ✅ ONE slide only
            spaceBetween: 0,         // ✅ no gaps
            centeredSlides: false,   // ✅ removes side spacing
            loop: true,

            autoplay: {
                delay: 9500,
                disableOnInteraction: false,
            },

            navigation: {
                nextEl: ".creative-carousal--hero .swiper-button-next",
                prevEl: ".creative-carousal--hero .swiper-button-prev",
            },

            pagination: {
                el: ".creative-carousal--hero .swiper-pagination",
                type: "progressbar",
            },

            // 🔒 lock breakpoints to 1 slide
            breakpoints: {
                320: {
                    slidesPerView: 1,
                },
                640: {
                    slidesPerView: 1,
                },
                768: {
                    slidesPerView: 1,
                },
                1024: {
                    slidesPerView: 1,
                },
            },
        }
    );

});
