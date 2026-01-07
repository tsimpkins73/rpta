module.exports = function (grunt) {
  require('load-grunt-tasks')(grunt);

  var sass = require('node-sass');

  grunt.initConfig({
    sass: {
      options: {
        implementation: sass,
        sourceMap: true,
        precision: 5,
      },
      dist: {
        files: {
          'css/styles.css': 'scss/boot.scss',
        }
      }
    },
    watch: {
      sass: {
        files: ['./scss/*.scss', './scss/*/*.scss'],
        tasks: ['sass'],
        options: {
          spawn: false,
          livereload: false,
        },
      },
      css: {
        files: ['./css/*.css'],
        options: {
          spawn: false,
          livereload: true,
        }
      }

    },
    concurrent: {
      watch: {
        tasks: ['watch:sass', 'watch:css'],
        options: {
          logConcurrentOutput: true,
        },
      },
    },

  });

  grunt.registerTask('buildcss', 'sass');
  grunt.registerTask('watch-all-concurrent', ['concurrent:watch']);
  grunt.registerTask('default', ['sass', 'watch-all-concurrent']);
};
