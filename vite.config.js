import { resolve } from 'node:path'

// Three pages: the landing page (/), the projects shelf (/projects and /project/<slug>) and the design notes (/design).
const shelf = (req, _res, next) => {
  if (/^\/(projects|project\/[^/.]+)\/?(\?.*)?$/.test(req.url)) req.url = '/projects/index.html'
  if (/^\/design\/?(\?.*)?$/.test(req.url)) req.url = '/design/index.html'
  next()
}
export default {
  appType: 'mpa',
  plugins: [{ name: 'shelf-routes', configureServer: (s) => { s.middlewares.use(shelf) }, configurePreviewServer: (s) => { s.middlewares.use(shelf) } }],
  build: { rollupOptions: { input: { home: resolve(import.meta.dirname, 'index.html'), projects: resolve(import.meta.dirname, 'projects/index.html'), design: resolve(import.meta.dirname, 'design/index.html') } } },
}
