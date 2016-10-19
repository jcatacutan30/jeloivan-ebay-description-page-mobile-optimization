var gulp = require('gulp'),
    storeSettings = require('./settings.json');

gulp.task('default', function() {
   
    var countries = storeSettings.COUNTRIES;
    countries.forEach(function(v, i, a){
        console.log(i + ": " + v);
    });
});