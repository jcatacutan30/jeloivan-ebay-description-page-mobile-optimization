var gulp = require('gulp'),
    directiveReplace = require('gulp-directive-replace'),
    print = require('gulp-print'),
    path = require('path'),
    sort = require('sort-stream2'),
    filter = require('gulp-filter'),
    rename = require('gulp-rename'),
    storeSettings = require('./settings.json');

var resDir = 'res/';
var buildDir = 'out/';

var dirs = {
    js: 'js/',
    images: 'img/',
    embeds: 'object/'
};

var perCountryPlaceholder = '-R0s3-';

gulp.task('default', function() {
    // Default Gulp task
});

gulp.task('compile-all', ['html', 'images'], function() {
    
});

gulp.task('html', function() {
    
    var countries = storeSettings.COUNTRIES;
    countries.forEach(function(v, i, a){
        
        var outPath = path.join(buildDir, storeSettings.STORE_CODE, storeSettings.TEMPLATE_CODE, v);
                
        const filterR0s3 = filter([
            resDir + '*.*',
            '!' + resDir + '*' + perCountryPlaceholder + '*',
            resDir + '*' + perCountryPlaceholder + v + '.*'
        ]);
        
        gulp.src(resDir + "/*.*")
            .pipe(sort(function (a, b) { return a.path.length - b.path.length; }))
            .pipe(filterR0s3)
            .pipe(rename(function(path){
                path.basename = path.basename.replace(perCountryPlaceholder + v, '');
            }))
            .pipe(gulp.dest(outPath));
    });
});

gulp.task('images', function() {
   
    var countries = storeSettings.COUNTRIES;
    countries.forEach(function(v, i, a){
        
        var outPath = path.join(buildDir, storeSettings.STORE_CODE, storeSettings.TEMPLATE_CODE, v, dirs.images);
                
        const filterR0s3 = filter([
            resDir + dirs.images + '*',
            '!' + resDir + dirs.images + '*' + perCountryPlaceholder + '*',
            resDir + dirs.images + '*' + perCountryPlaceholder + v + '.*'
        ]);
        
        gulp.src(resDir + dirs.images + "/*")
            .pipe(sort(function (a, b) { return a.path.length - b.path.length; }))
            .pipe(filterR0s3)
            .pipe(rename(function(path){
                path.basename = path.basename.replace(perCountryPlaceholder + v, '');
            }))
            .pipe(gulp.dest(outPath));
    });
});