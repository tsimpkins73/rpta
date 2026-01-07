/*
 * Get the real viewport width including the sidebars. This is necessary
 * to match the real media query because $(window).innerWidth() is off by 15px.
 * Usage: var vpWidth = window.viewport().width;
 */
window.viewport = function () {
  var e = window, a = 'inner';
  if (!('innerWidth' in window)) {
    a = 'client';
    e = document.documentElement || document.body;
  }
  return {width: e[a + 'Width'], height: e[a + 'Height']};
}

window.transEndEventNames = {
  'WebkitTransition': 'webkitTransitionEnd',
  'MozTransition': 'transitionend',
  'OTransition': 'oTransitionEnd otransitionend',
  'msTransition': 'MSTransitionEnd',
  'transition': 'transitionend'
};
window.transitionEnd = window.transEndEventNames[Modernizr.prefixed('transition')];

window.animEndEventNames = {
  'WebkitAnimation': 'webkitAnimationEnd',
  'MozAnimation': 'Animationend',
  'OAnimation': 'oAnimationEnd oAnimationend',
  'msAnimation': 'MSAnimationEnd',
  'animation': 'animationend'
};

window.animationEnd = window.animEndEventNames[Modernizr.prefixed('animation')];

;(function ($) {
  window.convertSVGToInline = function () {

    $('img.svg').each(function () {
      var $img = $(this);
      var imgID = $img.attr('id');
      var imgClass = $img.attr('class');
      var imgURL = $img.attr('src');

      $.ajax({
        url: imgURL,
        success: $.proxy(function ($img, imgID, imgClass, data) {
          // Get the SVG tag, ignore the rest
          var $svg = $("<div>" + data + "</div>").find('svg');
          // Add replaced image's ID to the new SVG
          if (typeof imgID !== 'undefined') {
            $svg = $svg.attr('id', imgID);
          }
          // Add replaced image's classes to the new SVG
          if (typeof imgClass !== 'undefined') {
            $svg = $svg.attr('class', imgClass + ' replaced-svg');
          }
          // Remove any invalid XML tags as per http:validator.w3.org
          $svg = $svg.removeAttr('xmlns:a');
          // Replace image with new SVG
          $img.replaceWith($svg);
        }, this, $img, imgID, imgClass),
        dataType: "text"
      });
    });
  }
})(jQuery);


// https://stackoverflow.com/a/22209579/1617768
// Adapted by Marc-Antoine Brodeur to add a param to be able to search with "contains" instead of "=="
// Usage:
//
// $('<b>').data('x', 1).filterByData('x', 1).length    // output: 1
// $('<b>').data('x', 1).filterByData('x').length       // output: 1

(function ($) {

  $.fn.filterByData = function (prop, val, contains) {
    var $self = this;
    var contains = typeof contains !== "undefined" ? contains : false;

    if (typeof val === 'undefined') {
      return $self.filter(
        function () {
          return typeof $(this).data(prop) !== 'undefined';
        }
      );
    }
    return $self.filter(
      function () {
        if (contains) {
          var splittedProp = String($(this).data(prop)).split(",");
          return $.inArray(String(val), splittedProp) !== -1;
        } else {
          return $(this).data(prop) == val;
        }
      }
    );
  };

})(window.jQuery);


// https://stackoverflow.com/a/22209579/1617768
// Adapted by Marc-Antoine Brodeur to search by property instead of data, and to add a param to be able to search with "contains" instead of "=="
// You can search for a key-value pair, you can additionally search for the presence of a prop, irrespective of its value.
//
// Usage:
//
// $('<b>').data('x', 1).filterByProperty('x', 1).length    // output: 1
// $('<b>').data('x', 1).filterByProperty('x').length       // output: 1

;(function ($) {

  $.fn.filterByProperty = function (prop, val, contains) {
    var $self = this;
    var contains = typeof contains !== "undefined" ? contains : false;

    if (typeof val === 'undefined') {
      return $self.filter(
        function () {
          return typeof $(this).prop(prop) !== 'undefined';
        }
      );
    }
    return $self.filter(
      function () {
        if (contains) {
          var splittedProp = String($(this).prop(prop)).split(",");
          return $.inArray(String(val), splittedProp) !== -1;
        } else {
          return $(this).prop(prop) == val;
        }
      }
    );
  };

})(jQuery);
