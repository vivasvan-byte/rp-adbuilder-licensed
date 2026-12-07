# RP AdBuilder (Licensed Edition)

Frontend client application for **RP AdBuilder**, protected by **Vivasvan License Manager**.

## Architecture

- **Thin Licensed Frontend:** Contains zero formatting rules, zero official item/vehicle/clothing databases, and zero ad-generation logic in the public repository or Vite production bundle (`dist/`).
- **Protected Backend Execution:** All catalogs and advertisement generation execute exclusively on authenticated Supabase Edge Functions (`protected-ad-catalog`, `protected-ad-generate`) after valid license key activation.
- **Fail-Closed Production Guard:** Production builds (`import.meta.env.PROD`) require `VITE_LICENSE_API_URL` (HTTPS Supabase URL, rejecting `localhost`/`127.0.0.1`) and `VITE_SUPABASE_ANON_KEY`.

## Development

```bash
npm install
npm test
npm run build
```

## Production Environment Variables

Configure via GitHub Actions Repository Variables (`vars.VITE_LICENSE_API_URL`, `vars.VITE_SUPABASE_ANON_KEY`) before deploying to GitHub Pages:

- `VITE_LICENSE_API_URL` — `https://<project-ref>.supabase.co`
- `VITE_SUPABASE_ANON_KEY` — Supabase project `anon` public key
