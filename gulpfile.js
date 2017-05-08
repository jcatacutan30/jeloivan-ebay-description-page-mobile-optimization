var gulp = require('gulp'),
    print = require('gulp-print'),
    path = require('path'),
    urljoin = require('url-join'),
    sort = require('sort-stream2'),
    filter = require('gulp-filter'),
    rename = require('gulp-rename'),
    build = require('gulp-build'),
    argv = require('yargs').argv,
    connect = require('gulp-connect'),
    open = require('gulp-open'),
    storeSettings = require('./settings.json');

var dirs = {
    js: 'js/',
    images: 'img/',
    embeds: 'object/',
    css: 'css/'
};

var resDir = 'res/',
    buildDir = 'out/',
    previewDir = 'preview/',
    perCountryPlaceholder = '-R0s3-';

var isPreview = false,
    previewPort = 8090;

var getOutputPath = function (countryCode){

    if (isPreview)
        return previewDir;

    return path.join(buildDir, storeSettings.STORE_CODE, storeSettings.TEMPLATE_CODE, 'ECELLUSA-' + countryCode.toUpperCase());
};

var getHtmlBuildTemplate = function (countryCode) {

    var templateURI = urljoin(storeSettings.TEMPLATES_PATH, storeSettings.STORE_CODE, storeSettings.TEMPLATE_CODE, countryCode.toUpperCase());
    templateURI = "[[template-url]]";

    var buildTemplate = {
        'partials': [
            {name: 'template-url', tpl: templateURI},
            {name: 'store-front-url', tpl: 'http://stores.[[store-url]]/' + storeSettings.STOREFRONT + '/'},
            {name: 'template-constants', tpl: storeSettings.CONSTANTS_PATH},

            {name: 'description', tpl: "[[description]]"},
            {name: 'features', tpl: "[[features]]"},
            {name: 'supplied', tpl: "[[supplied]]"},
            {name: 'free-shipping', tpl: "[[free-shipping]]"},
            {name: 'disclaimer', tpl: "[[disclaimer]]"},
            {name: 'copyright', tpl: "[[copyright]]"},
            {name: 'product-image', tpl: "[[product-image]]"},
            {name: 'features-image', tpl: "[[features-image]]"},
            {name: 'country-code', tpl: "[[country-code]]"},
            {name: 'header-desc', tpl: "[[header-desc]]"},
            {name: 'header-comp', tpl: "[[header-comp]]"},
            {name: 'header-supp', tpl: "[[header-supp]]"},
            {name: 'header-copy', tpl: "[[header-copy]]"},
            {name: 'country-domain', tpl: "[[country-domain]]"},

            {name: 'title', tpl: "[[title]]"}
        ]
    }

    if (isPreview) {

        buildTemplate['partials'] = [
            {name: 'template-url', tpl: ''},
            {name: 'store-front-url', tpl: 'http://stores.' + storeSettings.COUNTRY_DOMAINS[countryCode] + '/' + storeSettings.STOREFRONT + '/'},
            {name: 'template-constants', tpl: storeSettings.CONSTANTS_PATH},

            {name: 'description', tpl: storeSettings.SAMPLE.description},
            {name: 'features', tpl: storeSettings.SAMPLE.features},
            {name: 'supplied', tpl: storeSettings.SAMPLE.supplied},
            {name: 'free-shipping', tpl: storeSettings.SAMPLE.freeShipping},
            {name: 'disclaimer', tpl: storeSettings.SAMPLE.disclaimer},
            {name: 'copyright', tpl: storeSettings.SAMPLE.copyright},
            {name: 'product-image', tpl: storeSettings.SAMPLE.productImage},
            {name: 'features-image', tpl: storeSettings.SAMPLE.featuresImage},
            {name: 'header-desc', tpl: storeSettings.SAMPLE.headerDescription},
            {name: 'header-comp', tpl: storeSettings.SAMPLE.headerCompany},
            {name: 'header-supp', tpl: storeSettings.SAMPLE.headerSupport},
            {name: 'header-copy', tpl: storeSettings.SAMPLE.headerCopyright},
            {name: 'country-domain', tpl: storeSettings.COUNTRY_DOMAINS[countryCode]},
            {name: 'country-code', tpl: countryCode},

            {name: 'title', tpl: storeSettings.SAMPLE.title}
        ]
    }

    return buildTemplate;
};

gulp.task('default', function() {
    // Default Gulp task
});

gulp.task('compile-all', ['html', 'images', 'css'], function() {
    // Compile all domain templates
});

gulp.task('set-preview', function(){

    isPreview = true;

    if (typeof argv.ccode == 'undefined')
        argv.ccode = 'uk';
});

gulp.task('preview', ['set-preview', 'compile-all'], function() {

    connect.server({
        root:'preview/',
        port:previewPort,
        livereload:true
    });

    var options = {
        uri: 'http://localhost:' + previewPort,
        app: 'chrome'
    };

    gulp.src(__filename)
    .pipe(open(options));
});

gulp.task('html', function() {

    var countries = storeSettings.COUNTRIES;
    if (typeof argv.ccode != 'undefined')
        countries = [argv.ccode];

    countries.forEach(function(v, i, a){

            const filterR0s3 = filter([
                    resDir + '*.*',
                    '!' + resDir + '*' + perCountryPlaceholder + '*',
                    resDir + '*' + perCountryPlaceholder + v + '.*'
            ]);

            gulp.src(resDir + "/*.*")
                .pipe(sort(function (a, b) {
                    return a.path.length - b.path.length;
                }))
                .pipe(filterR0s3)
                .pipe(rename(function (p) {
                    p.basename = p.basename.replace(perCountryPlaceholder + v, '');
                }))
                .pipe(build(getHtmlBuildTemplate(v), getHtmlBuildTemplate(v)))
                .pipe(gulp.dest(getOutputPath(v)));

    });
});

gulp.task('css', function() {

    var countries = storeSettings.COUNTRIES;
    if (typeof argv.ccode != 'undefined')
        countries = [argv.ccode];
    countries.forEach(function(v, i, a){

        const filterR0s3 = filter([
            resDir + dirs.css + '*',
            '!' + resDir + dirs.css + '*' + perCountryPlaceholder + '*',
            resDir + dirs.css + '*' + perCountryPlaceholder + v + '.*'
        ]);

        gulp.src(resDir + dirs.css + "/*")
            .pipe(sort(function (a, b) { return a.path.length - b.path.length; }))
            .pipe(filterR0s3)
            .pipe(rename(function(p){
                p.basename = p.basename.replace(perCountryPlaceholder + v, '');
            }))
            .pipe(gulp.dest(path.join(getOutputPath(v), dirs.css)));
    });
});

gulp.task('images', function() {

    var countries = storeSettings.COUNTRIES;
    if (typeof argv.ccode != 'undefined')
        countries = [argv.ccode];
    countries.forEach(function(v, i, a){

        const filterR0s3 = filter([
            resDir + dirs.images + '*',
            '!' + resDir + dirs.images + '*' + perCountryPlaceholder + '*',
            resDir + dirs.images + '*' + perCountryPlaceholder + v + '.*'
        ]);

        gulp.src(resDir + dirs.images + "/*")
            .pipe(sort(function (a, b) { return a.path.length - b.path.length; }))
            .pipe(filterR0s3)
            .pipe(rename(function(p){
                p.basename = p.basename.replace(perCountryPlaceholder + v, '');
            }))
            .pipe(gulp.dest(path.join(getOutputPath(v), dirs.images)));
    });
});
