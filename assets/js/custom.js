// Site behavior for sochopenmic.com //

jQuery(function ($) {
    "use strict";

    var $window = $(window);
    var $navbar = $(".navbar");
    var $backTop = $("#back-top");
    var mainTop = $("#main").offset().top;

    /* ----- Navbar style + back-to-top button on scroll ----- */

    $window.on("scroll", function () {
        var scrollTop = $window.scrollTop();

        if (scrollTop > mainTop) {
            $navbar.addClass("past-main effect-main");
        } else {
            $navbar.removeClass("past-main");
        }

        if (scrollTop > 1000) {
            $backTop.fadeIn();
        } else {
            $backTop.fadeOut();
        }
    });

    $backTop.on("click", function () {
        $("html, body").animate({ scrollTop: 0 }, 1500);
        return false;
    });

    /* ----- Smooth scrolling for same-page links ----- */

    $('a.js-scroll-trigger[href*="#"]:not([href="#"])').on("click", function () {
        if (
            location.pathname.replace(/^\//, "") ===
                this.pathname.replace(/^\//, "") &&
            location.hostname === this.hostname
        ) {
            var target = $(this.hash);
            if (target.length) {
                $("html, body").animate(
                    { scrollTop: target.offset().top - 54 },
                    1000,
                    "easeInOutExpo"
                );
                return false;
            }
        }
    });

    // Close the mobile menu after a nav link is clicked
    $(".js-scroll-trigger").on("click", function () {
        $(".navbar-collapse").collapse("hide");
    });

    /* ----- Footer year ----- */

    $(".js-year").text(new Date().getFullYear());

    /* ----- Scroll-reveal animations ----- */

    new WOW().init();
});
