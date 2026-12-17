# Python Web Sandbox

A lightweight, client-side Python interpreter running completely inside the browser via **Pyodide (WebAssembly)** and **Monaco Editor**, with interactive `stdin`/`stdout`/`stderr` console support and responsive mobile tabs.

**Live Deployment:** [https://py-liart-eta.vercel.app](https://py-liart-eta.vercel.app)

## Tech Stack

- HTML5 & CSS3
- Vanilla JavaScript
- Monaco Editor (Python syntax highlighting)
- Pyodide v0.26.1 (WebAssembly CPython runtime)

## Project Structure

- `index.html` — Application shell, editor pane, and console layout
- `app.js` — Monaco Editor initialization and Pyodide WebAssembly execution loop
- `style.css` — Dark IDE styling and responsive mobile editor/console tabs

## Getting Started

```bash
git clone https://github.com/krishna-tech1/python-web-sandbox.git
cd python-web-sandbox
npx serve .  # or open index.html via any static web server
```

## License

Licensed under the [MIT License](./LICENSE).
