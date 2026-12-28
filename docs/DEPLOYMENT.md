# Deploying to Vercel

1. Push this folder to a Git repository.
2. In Vercel: **Add New > Project**, import it. The Next.js defaults are correct.
3. Optionally set `NEXT_PUBLIC_SITE_URL` to the public address. It is baked in at build time.
4. Deploy, then add the domain under **Settings > Domains**.

After a deploy, check `/sitemap.xml`, `/robots.txt`, `/llms.txt` and a shared link preview.
