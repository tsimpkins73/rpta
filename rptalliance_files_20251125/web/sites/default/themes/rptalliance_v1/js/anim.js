(function ($, Drupal, window, document, drupalSettings) {
  var viewportHeight = window.innerHeight * 0.86;

  // To understand behaviors, see https://www.drupal.org/docs/drupal-apis/javascript-api/javascript-api-overview#s-drupalbehaviors
  Drupal.behaviors.rptalliance_v1_anim = {

    attach: function (context, settings) {

      // if ($("#barba-wrapper").length == 0) {
      //   return;
      // }

      Drupal.behaviors.rptalliance_v1_anim.prepareDom();
      Drupal.behaviors.rptalliance_v1_anim.TopPageAnim();
      Drupal.behaviors.rptalliance_v1_anim.loadImageLazyLoad();

      if (context == document) {
        Drupal.behaviors.rptalliance_v1_anim.inView();
      }
    },

    prepareDom: function () {

      // Animate the content manually, content would break when in .theme
      $(".field-name-field-paragraph-reference3 .paragraph--type-square").attr({
        "data-animation": "fadeInUp",
        "data-animation-delay": "0.2s",
        "data-animation-duration": "2.1s"
      }).addClass("in-view");

    },

    TopPageAnim: function () {
      var selectors = [
        $(".field-name-field-media-blocks > .field-items > .field-item"),
      ];

      // Basic Page
      // if ($("body").is(".page-node-type-basic-page")) {
      //   var splitting = Splitting({
      //     /* target: String selector, Element, Array of Elements, or NodeList */
      //     target: [
      //       ".field-name-field-longtext1-i18n h2.splitting",
      //     ],
      //     by: "lines",
      //     key: null
      //   });
      //
      //   if (splitting[0]) {
      //     selectors.unshift(splitting[0].lines);
      //   }
      // }
      //
      // // Front Page
      // if ($("body").is(".page-node-type-front-page")) {
      //   selectors.unshift($(".outpostmtl-interactive-logo"));
      // }

      // Animate
      var delay = 0;
      $.each(selectors, function (index, el) {
        $.each($(el), function (index_child, el_child) {
          $(el_child).css({
            "animation-delay": delay + "s",
            "transition-delay": delay + "s",
            "animation-duration": "2.1s",
            "transition-duration": "2.1s",
          }).addClass("animated fadeInUp")

          delay += 0.2;
        });
      });

    },

    loadImageLazyLoad: function () {
      inView('.node--type-project:not(.node--view-mode-full) img, .node--type-product:not(.node--view-mode-full) img').on('enter', function (el) {
        if ($(el).hasClass("lazyloaded")) {
          return;
        }

        // allow to load image
        $(el).attr("src", $(el).attr("data-src"));

        // show image when it's loaded
        $(el).one("load", function () {
          requestAnimationFrame(function () {
            setTimeout(function () {
              $(el).parents(".field-name-field-image1").addClass("loaded");
            }, 400);
          });
        }).each(function () {
          if (this.complete) {
            // trigger load event if image is in cache
            $(this).trigger('load');
          }
        });

        // prevent from redoing this again
        $(el).addClass("lazyloaded");
      });
    },

    // Animation using inview
    inView: function () {
      inView.offset({
        top: 100,
        bottom: 75
      });

      inView('.in-view').on('enter', function (el) {

        if ($(el).hasClass("animated") || $(el).hasClass("animation-done")) {
          return;
        }

        var animation = $(el).data("animation");
        var delay = $(el).data("animation-delay");
        var duration = $(el).data("animation-duration");

        if (delay !== null && delay !== '') {
          $(el).css("animation-delay", delay);
          $(el).css("transition-delay", delay);
        }

        if (duration !== null && duration !== '') {
          $(el).css("animation-duration", duration);
          $(el).css("transition-duration", duration);
        }

        $(el).addClass("animated");
        $(el).addClass(animation);
        $(el).removeClass("in-view");

        // Remove animation on element to enable parallax
        $(el).one(window.animationEnd, function () {
          $(el).addClass("animation-done").removeClass("animated").removeClass(animation).removeAttr("style");
        });

      });

    },
  }

})(jQuery, Drupal, this, this.document, drupalSettings);
