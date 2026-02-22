'use strict'

const { src, dest } = require('gulp')
const zip = require('gulp-zip').default

const UI_SRC = 'src'
const UI_DEST = 'build'
const BUNDLE_NAME = 'ui-bundle.zip'

function bundle () {
  return src(UI_SRC + '/**/*')
    .pipe(zip(BUNDLE_NAME))
    .pipe(dest(UI_DEST))
}

module.exports = { bundle, default: bundle }
