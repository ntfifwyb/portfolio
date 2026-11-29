# Portfolio Website

The user's personal portfolio as a standalone website on their own domain, the link that
goes on their CV. The home page is a decompressor: it shows itself LZ77-compressed and
unfurls as you read.

Live: <https://portfolio-website-3e6.pages.dev/>

Status: the decompressor with its Huffman tree beside it, every public project, a project list, previews, skills and contact pages, stats at the bottom, in English, Spanish, German and Esperanto (v0.12.0). Spec: [docs/BRIEF.md](docs/BRIEF.md);
what it does: [docs/PRODUCT.md](docs/PRODUCT.md).

## Run

```sh
python3 -m http.server -d site 8000   # then open http://localhost:8000
./.local-ci                            # syntax check and unit tests (node --test)
npx wrangler pages deploy              # deploy site/ to Cloudflare Pages
tools/refresh-devstats.mjs --dry-run   # what the 2-hourly devstats timer would deploy
```

Code is MIT ([LICENSE](LICENSE)); texts, screenshots and videos are all rights reserved.
