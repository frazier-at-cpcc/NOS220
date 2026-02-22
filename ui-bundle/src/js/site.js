;(function () {
  'use strict'

  // Nav toggle for mobile
  var navToggle = document.querySelector('.nav-toggle')
  if (navToggle) {
    navToggle.addEventListener('click', function () {
      var navContainer = document.querySelector('.nav-container')
      if (navContainer) {
        navContainer.classList.toggle('is-active')
      }
    })
  }

  // Expand nav tree to show current page
  var currentPageLink = document.querySelector('.nav-link.is-current-page')
  if (currentPageLink) {
    var parent = currentPageLink.closest('.nav-item')
    while (parent) {
      parent.classList.add('is-active')
      parent = parent.parentElement ? parent.parentElement.closest('.nav-item') : null
    }
  }
})()
