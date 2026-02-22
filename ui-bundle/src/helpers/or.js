'use strict'

module.exports = (...args) => {
  const options = args.pop()
  return args.find(Boolean) || false
}
