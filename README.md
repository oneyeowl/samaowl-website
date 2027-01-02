# SamaOwl website

Public site for Momiji and Aoba. Each app has English and Japanese policy pages. See the Momiji README for credits and licensing.

## Local preview

Run `python -m http.server 4178 --bind 127.0.0.1` from this folder and open http://127.0.0.1:4178/. The site uses static files with relative URLs so GitHub Pages can serve it from a repository subdirectory. No build step is required.

## Adding a product

1. Create a directory alongside `aoba/` and `momiji/`. Start with the page structure in `aoba/index.html`. Replace the metadata, section links, content, artwork and policies. Remove the quiz script and markup unless the new product needs them.
2. Add another `a.product` to `.products` in the root `index.html`. Supply the icon and an illustrated landscape cover with the focal point on the right.
3. Set the card background and `--accent` in `site.css`. Keep product-specific styles scoped to the new product. The grid wraps automatically.
4. Check the card, section links, All apps link, policy language switches and browser history on mobile and desktop. The masthead and footer are static HTML on each page, so update all copies when changing global links.

See `momiji/README.md` for font and illustration credits.
Additional product pages live in plans/. When adding a product, update the homepage catalog and the next-app links.
