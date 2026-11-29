# Portfolio Website

The user's personal portfolio as a standalone website on their own domain, the link that
goes on their CV. Projects are shown as a rotating, recursive tesseract: AI is the inner
cube, seven project areas are the other cells, and each cell opens into a tesseract of its own.

Live: <https://portfolio-website-3e6.pages.dev/>

Status: the tesseract with every public project, a project list, previews, skills and hobbies pages, in English, Spanish, German and Esperanto (v0.7.1). Spec: [docs/BRIEF.md](docs/BRIEF.md);
what it does: [docs/PRODUCT.md](docs/PRODUCT.md).

## Run

```sh
python3 -m http.server -d site 8000   # then open http://localhost:8000
./.local-ci                            # syntax check and unit tests (node --test)
npx wrangler pages deploy              # deploy site/ to Cloudflare Pages
```

Code is MIT ([LICENSE](LICENSE)); texts, screenshots and videos are all rights reserved.
