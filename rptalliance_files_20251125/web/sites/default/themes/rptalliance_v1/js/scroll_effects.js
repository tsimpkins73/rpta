(function ($, Drupal, window, document, drupalSettings) {

  var baseInnerHeight = 0;
  var scrolledAmount = 0;
  var lastScrollTop = 0;

  // To understand behaviors, see https://drupal.org/node/756722#behaviors
  Drupal.behaviors.rptalliance_v1_scroll_effects = {

    attach: function (context, settings) {

      // if ($("#barba-wrapper").length == 0) {
      //   return;
      // }

      // save inner height so we know if it changes later
      baseInnerHeight = window.innerHeight;

      $(window).off('scroll').on('scroll', $.proxy(Drupal.behaviors.rptalliance_v1_scroll_effects.requestScroll, this)).trigger("scroll");

      $(window).resize(function (e) {
        Drupal.behaviors.rptalliance_v1_scroll_effects.resize(e);
      });
    },

    requestScroll: function (e) {
      // 60 FPS scroll event to update things
      if (typeof $(e.currentTarget).data("last-scroll-y") !== "undefined") {
        scrolledAmount = $(e.currentTarget).data("last-scroll-y") - $(e.currentTarget).scrollTop();
      }

      $(e.currentTarget).data("last-scroll-y", $(e.currentTarget).scrollTop());
      Drupal.behaviors.rptalliance_v1_scroll_effects.requestTick($(e.currentTarget), e);
    },

    requestTick: function ($el, e) {
      if (!$el.data("ticking")) {
        window.requestAnimationFrame($.proxy(Drupal.behaviors.rptalliance_v1_scroll_effects.updateScroll, this, $el, e));
        $el.data("ticking", true);
      }
    },

    updateScroll: function ($el, e) {
      $el.data("ticking", false);

      Drupal.behaviors.rptalliance_v1_scroll_effects.updateParallax($el.data("last-scroll-y"));

      // Here you can add functions to handle scroll update
      Drupal.behaviors.rptalliance_v1_scroll_effects.updateFixedHeader($el.data("last-scroll-y"));

      // Project/Product - Listing
      Drupal.behaviors.rptalliance_v1_scroll_effects.updateFixedColumn($el.data("last-scroll-y"));
    },

    updateParallax: function (y) {
      y = typeof y !== "undefined" ? y : 0;

      $(".parallax-enabled:not(.parallax-disabled)").each(function () {
        if ($(this).hasClass("in-view") || $(this).hasClass("animated") && !$(this).hasClass("animation-done")) {
          return;
        }

        var speed = typeof $(this).data("parallax-speed") !== "undefined" ? $(this).data("parallax-speed") : 1;

        if ($(this).hasClass("parallax-always")) {
          new TweenMax.to($(this), 0, {
            y: (-y * speed),
            ease: Linear.easeNone
          });
        } else {

          if (inView.is($(this)[0])) {
            $(this).addClass("is-in-viewport");

            var lastY = typeof $(this).data("last-parallax-y") !== "undefined" ? $(this).data("last-parallax-y") : 0;
            var lastOffsetY = typeof $(this).data("last-offset-y") !== "undefined" ? $(this).data("last-offset-y") : y;

            var newY = lastY + ((y - lastOffsetY) * speed);
            $(this).data("last-parallax-y", newY);
            $(this).data("last-offset-y", y);

            new TweenMax.to($(this), 0, {
              y: -newY,
              ease: Linear.easeNone
            });
          } else {
            $(this).removeClass("is-in-viewport");
          }
        }

      });
    },

    updateFixedHeader: function (scroll) {
      var directionDown = (scroll > lastScrollTop);

      if (scroll < $("#header").outerHeight()) {
        $("#header").addClass("fixed");
        if (window.viewport().width >= 1000) {
          $("#header").addClass("full-height");
        }
      } else if (directionDown && scroll > $("#header").outerHeight()) {
        $("#header").removeClass("fixed full-height");
      } else {
        $("#header").addClass("fixed");
      }

      lastScrollTop = scroll;
    },

    updateFixedColumn: function (scroll) {
      if (window.viewport().width >= 750) {
        $.each($(".projects-listing-wrapper, .products-listing-wrapper"), function (index, el) {

          var bounding = el.getBoundingClientRect();
          var windowHeight = (window.viewport().height / 2) + Drupal.behaviors.rptalliance_v1.offsetTopCategories;

          if ((bounding.top + ($('.categories-listing').outerHeight() / 2) - 1) < windowHeight) {
            $(".categories-listing a").eq(index).addClass("active").removeClass("disabled")
              .siblings().removeClass("active").addClass("disabled");
          }
        });
      }
    },

    goToTop: function () {

      $('html, body').animate({
        scrollTop: 0
      }, 500, 'easeOutQuad');
    },

    goToAnchor: function (anchor) {
      if ($("#" + anchor).length > 0) {
        var offsetTop = $("body").hasClass("jmcouillard-manager") ? 100 : 40;
        var y = $("#" + anchor).offset().top - offsetTop - $(".menu-button-container.sticky").height();

        $('html, body').animate({
          scrollTop: y
        }, 500, "easeOutQuart");
      }
    },

    enableScroll: function () {
      if ($("body").css('overflow') != 'hidden') {
        Drupal.behaviors.rptalliance_v1_scroll_effects.scrollPosition = window.pageYOffset;
      }
      $("body").css('overflow', '');
      $("body").css('position', '');
      $("body").css('top', '');
      $("body").width('');
      $(window).scrollTop(Drupal.behaviors.rptalliance_v1_scroll_effects.scrollPosition);

      requestAnimationFrame(function () {
        $("html, body").removeClass("not-smooth").removeClass("scroll-is-disabled");
      });
    },

    disableScroll: function () {
      $("html, body").addClass("not-smooth").addClass("scroll-is-disabled");
      var oldWidth = $("body").innerWidth();
      Drupal.behaviors.rptalliance_v1_scroll_effects.scrollPosition = window.pageYOffset;
      $("body").css('overflow', 'hidden');
      $("body").css('position', 'fixed');
      $("body").css('top', `-${Drupal.behaviors.rptalliance_v1_scroll_effects.scrollPosition}px`);
      $("body").width(oldWidth);
    },

    resize: function (e) {
      Drupal.behaviors.rptalliance_v1_scroll_effects.requestScroll(e);
    }


  }

})(jQuery, Drupal, this, this.document, drupalSettings);
