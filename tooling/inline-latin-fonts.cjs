const { readFileSync } = require('node:fs')
const { join } = require('node:path')

// Embed only the six Latin faces used on English routes. Other unicode ranges stay on demand.
module.exports = function inlineLatinFonts(source) {
  const css = source.replace(
    /url\(['"]?(\/assets\/(?:se-use-cases\/assets\/)?fonts\/(?:font-(?:1|8|109|210)|newsreader-latin(?:-italic)?)\.woff2)['"]?\)/g,
    (_, asset) => {
      const filename = join(this.rootContext, 'public', asset)
      this.addDependency(filename)
      return `url("data:font/woff2;base64,${readFileSync(filename).toString('base64')}")`
    },
  )
  return css.replace(/@font-face\s*\{[^}]*\}/g, (face) =>
    face.includes('data:font/woff2;base64,')
      ? face.replace('font-display: swap', 'font-display: block')
      : face,
  )
}
