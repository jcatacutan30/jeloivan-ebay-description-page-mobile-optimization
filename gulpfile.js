var gulp = require('gulp'),
    directiveReplace = require('gulp-directive-replace'),
    print = require('gulp-print'),
    path = require('path'),
    sort = require('sort-stream2'),
    filter = require('gulp-filter'),
    rename = require('gulp-rename'),
    storeSettings = require('./settings.json');

var paths = {
    js: 'res/js',
    images: 'res/images',
    embeds: 'res/object',
    buildDir: 'out'
};

var perCountryPlaceholder = '-R0s3-';

gulp.task('default', function() {
    // Default Gulp task
});

gulp.task('compile-all', ['images'], function() {
    
});

gulp.task('images', function() {
   
    var countries = storeSettings.COUNTRIES;
    countries.forEach(function(v, i, a){
        
        console.log("Processing " + v.toUpperCase());
        var outPath = path.join(paths.buildDir, storeSettings.STORE_CODE, storeSettings.TEMPLATE_CODE, v, "images");
                
        const filterR0s3 = filter([
            'res/images/*',
            '!res/images/*' + perCountryPlaceholder + '*',
            'res/images/*' + perCountryPlaceholder + v + '.*'
        ]);
        
        gulp.src(paths.images + "/*")
            .pipe(sort(function (a, b) { return a.path.length - b.path.length; }))
            .pipe(filterR0s3)
            .pipe(rename(function(path){
                path.basename = path.basename.replace(perCountryPlaceholder + v, '');
            }))
            .pipe(gulp.dest(outPath));
    });
});