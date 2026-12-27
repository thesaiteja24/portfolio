# Deploying to Vercel

1. Push this folder to a **private** Git repository.
2. In Vercel: **Add New > Project**, import it. The Next.js defaults are correct.
3. Under **Settings > Environment Variables** add, for Production:

   | Name | Value |
   | --- | --- |
   | `MONGODB_URI` | Atlas connection string |
   | `MONGODB_DB` | `portfolio` |
   | `ADMIN_EMAIL` | your sign-in email |
   | `ADMIN_PASSWORD_HASH` | from `bun run admin:hash` |
   | `NEXT_PUBLIC_SITE_URL` | `https://thesaiteja.dev` |

4. In Atlas **Network Access**, the build and the functions must be able to connect. Vercel's
   outgoing addresses are not fixed on standard plans, so this usually means allowing
   `0.0.0.0/0`. If you do, use a long random database password and a user limited to the
   `portfolio` database. Vercel's Atlas integration or static outbound IPs are alternatives.
5. Deploy, then add `thesaiteja.dev` under **Settings > Domains** and follow the DNS records shown.
6. Open `https://thesaiteja.dev/admin` and import the starter content if the database is new.

Notes

- Preview deployments should use a different `MONGODB_DB`, or no admin variables at all.
- If the database is unreachable during a build, the build fails on purpose. At runtime the
  last good page keeps being served.
- `NEXT_PUBLIC_SITE_URL` is baked in at build time; redeploy after changing it.
- Changing `ADMIN_PASSWORD_HASH` (then redeploying) signs out every session.

After the first deploy, check `/sitemap.xml`, `/robots.txt`, `/llms.txt` and a shared link preview.
