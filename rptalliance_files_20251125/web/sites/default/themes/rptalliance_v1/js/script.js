(function ($, Drupal, window, document, drupalSettings) {
  var oldScrollTop = $(window).scrollTop();
  var lastTime = 0;
  var tween;

  // To understand behaviors, see https://www.drupal.org/docs/drupal-apis/javascript-api/javascript-api-overview#s-drupalbehaviors
  Drupal.behaviors.rptalliance_v1 = {
    context: "",
    currentPage: [],
    loading: false,
    swiperSlider: [],
    frontSlider: [],
    offsetTop: 20,
    offsetTopCategories: 0,

    attach: function (context, settings) {

      this.context = context;

      // if ($("#barba-wrapper").length == 0) {
      //   return;
      // }

      this.prepareDom();
      this.initTriggers();
      this.initShrinkToFit();
      this.initGhostDesign();
      this.initSlider();
      this.readMore();
      this.buttonFile();

      window.convertSVGToInline();

      // Reset currentPage
      //Drupal.behaviors.rptalliance_v1.currentPage = 1;

      $(window).off("resize").on("resize", function () {
        Drupal.behaviors.rptalliance_v1.resize();
        $(window).trigger("scroll");
      });

      Drupal.behaviors.rptalliance_v1.resize();
    },

    prepareDom: function () {

      // Init svg animations
      $(".paragraph--type-column-child svg").each(function (index, el) {
        new Vivus(this, {duration: 250, pathTimingFunction: Vivus.EASE_OUT});
      });

      // Frontpage - hero
      $("body.frontpage .field-name-field-blocks > .field-items > .field-item:first-child .parallax-enabled").addClass("parallax-always");

      // Footer social menu : add SVG arrow
      $('#block-footer ul.menu li a').each(function () {
        $('<span><img class="svg" src="' + drupalSettings.pathToTheme + '/images/social-arrow.svg" /></span>').insertAfter(this);
      });

      // Titles : add SVG arrow
      $('.arrow-down').each(function () {
        $(this).append('<span><img class="svg" src="' + drupalSettings.pathToTheme + '/images/arrow-down.svg" /></span>');
        //$('<span><img class="svg" src="'+ drupalSettings.pathToTheme +'/images/arrow-down.svg" /></span>').append(this);
      });

      if ($('.paragraph--type-square').hasClass('Right')) {
        $('.paragraph--type-block-with-square .field-name-field-item-text-or-image').addClass('right');
      }

      if ($('.paragraph--type-square').hasClass('Left')) {
        $('.paragraph--type-block-with-square .field-name-field-item-text-or-image').addClass('left');
      }

      // Prevent transition from showing on load (when console open, etc).
      $(document).ready(function () {
        $("body").addClass("ready");
      });

    },

    initTriggers: function () {
      $("#header-menu-mobile").hide();

      $(".menu-toggle").off("click").on("click", function (e) {
        var $currentTarget = $(e.currentTarget);

        $("#header-menu-mobile").toggle('slide', {direction: 'right'}, 500);

        if ($(".menu-toggle").is(".is-active")) {
          $(".menu-toggle").removeClass("is-active");
          $("#sidebar-menu, #header-mobile").removeClass("menu-shown");
          Drupal.behaviors.rptalliance_v1_scroll_effects.enableScroll();

        } else {
          $(".menu-toggle").addClass("is-active");
          $("#sidebar-menu, #header-mobile").addClass("menu-shown");
          Drupal.behaviors.rptalliance_v1_scroll_effects.disableScroll();
        }
      });

      $("#content").off("click").on("click", function (e) {
        $(".menu-toggle").removeClass("is-active");
        $("body").removeClass("disable-scroll");
        $("#sidebar-menu, #header").removeClass("menu-shown");
      });

      $("#header-menu-mobile .block-menu .menu-item a").off("click").on("click", function (e) {
        // When clicking on mobile menu item, close menu.
        $("#header-menu-mobile").toggle('slide', {direction: 'right'}, 500);
        $(".menu-toggle").removeClass("is-active");
        $("#sidebar-menu, #header-mobile").removeClass("menu-shown");
        Drupal.behaviors.rptalliance_v1_scroll_effects.enableScroll();

        // change the menu's active trail if necessary
        if ($(this).data('drupal-link-system-path') == 'node/6') {
          $('ul.menu li').removeClass('menu-item--active-trail');
          $(this).parent().addClass('menu-item--active-trail');
        }
      });

    },

    initShrinkToFit: function () {
      $('#team-listing .content-title').each(function (i, el) {
        var containerWidth = $(this).outerWidth();
        var titleWidth = $(this).find('.field-name-node-title h2').outerWidth(true);
        //console.log(titleWidth);
        $(this).find('.title-info-wrapper').css('flex-basis', containerWidth - titleWidth - 110 + 'px');
      });
    },

    initGhostDesign: function () {
      //-- Add design image over site to style sizes accordingly
      $('body').append("<div class='ghost-design'></div>");
    },

    initSlider: function () {
      // Preparation pour le sliders
      $(".paragraph--type-slider .field-name-field-paragraph-reference").addClass("swiper-container");
      $(".paragraph--type-slider .field-name-field-paragraph-reference").find("> .field-items").addClass("swiper-wrapper");
      $(".paragraph--type-slider .field-name-field-paragraph-reference").find("> .field-items > .field-item").addClass("swiper-slide");

      // Pagination
      $(".paragraph--type-slider .field-name-field-paragraph-reference").append("<div class='swiper-pagination'></div>");

      var swiper = new Swiper('.swiper-container', {
        //loop: true,
        slidesPerView: 1,
        autoplay: {
          delay: 8000,
        },
        pagination: {
          el: ".swiper-pagination",
          clickable: true,
        },

        watchOverflow: true,
      });
    },

    readMore: function () {

      //teams
      $('#teams-listing .teams .node--type-team .field-name-node-link a').removeAttr('href');
      $.fn.extend({
        toggleText: function (a, b) {
          if (this.text() == a) {
            this.text(b);
          } else {
            this.text(a)
          }
        }
      });

      // -- Team members
      $('#teams-listing .teams .entity-wrapper .node--type-team .field-name-node-link a').on('click', function (e) {
        $(this).toggleText("Read less", "Read more");
        $(this).parents(".field-name-node-link").siblings(".field-name-field-longtext2-i18n").slideToggle();
      });

      // -- Services
      $.each($('#services-listings .entity-wrapper .node--type-services'), function (index, el) {
        // Move read more inside content
        $(el).find(".field-name-node-link").appendTo($(el).find(".field-name-field-longtext1-i18n .field-item > *").last());
      });

      $('#services-listings .entity-wrapper .node--type-services .field-name-node-link, #services-listings .entity-wrapper .node--type-services .field-name-node-title h2').on('click', function (e) {
        e.preventDefault()

        var target = $(this).parents('.node--type-services');

        // Close previous opened
        $('.node--type-services').not(target).removeClass('active-read');
        $('.node--type-services').not(target).find('.field-name-field-longtext2-i18n').slideUp();
        // Open current
        target.toggleClass('active-read');
        target.find('.field-name-field-longtext2-i18n').slideToggle();
      });


    },

    buttonFile: function () {
      $('#career #career-form-wrapper form .button-file').on('click', function () {
        $('#edit-resume-file').click();
      });

      $('#edit-resume-file').change(function () {
        var file = $('#edit-resume-file')[0].files[0].name;
        $('#career #career-form-wrapper form .button-file').html(file);
      });

    },

    resize: function () {
      // Close menu
      if ($('.mobile-toggle').is(".is-active")) {
        $('.mobile-toggle').trigger("click");
      }
    }

  };

})
(jQuery, Drupal, this, this.document, drupalSettings);
