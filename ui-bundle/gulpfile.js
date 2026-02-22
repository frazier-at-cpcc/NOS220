'use strict'

const { parallel, series, src, dest } = require('gulp')
const zip = require('gulp-zip')
const merge = require('merge-stream')
const path = require('path')
const through = require('through2')
const vfs = require('vinyl-fs')

const UI_SRC = 'src'
const UI_DEST = 'build'
const BUNDLE_NAME = 'ui-bundle.zip'

// Get the default UI files
const defaultUiPath = path.dirname(require.resolve('@antora/ui-default'))

function bundleDefaultUi () {
  return vfs.src([
    path.join(defaultUiPath, '**/*'),
    '!' + path.join(defaultUiPath, 'css/**'),
    '!' + path.join(defaultUiPath, 'layouts/**'),
    '!' + path.join(defaultUiPath, 'partials/header-content.hbs'),
    '!' + path.join(defaultUiPath, 'partials/footer-content.hbs'),
  ])
}

function bundleDefaultCss () {
  return vfs.src(path.join(defaultUiPath, 'css/**'))
}

function bundleCustomSrc () {
  return vfs.src(path.join(UI_SRC, '**/*'))
}

function bundle () {
  return merge(bundleDefaultUi(), bundleDefaultCss(), bundleCustomSrc())
    .pipe(zip(BUNDLE_NAME))
    .pipe(dest(UI_DEST))
}

module.exports = { bundle, default: bundle }
