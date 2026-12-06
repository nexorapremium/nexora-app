# NEXORA Royal Edition – Frontend Upgrade

This is an upgraded version of the existing NEXORA static marketplace prototype.

## Included in this build
- Royal navy and gold visual treatment with animated offer banners
- Multi-image product galleries with thumbnail selection and image counter
- Product video URL field
- Add-to-bag quantity controls and subtotal
- Separate seller WhatsApp and NEXORA admin WhatsApp order actions
- Admin offer creation, enable/disable, deletion, start/end scheduling, discount, product targeting and stock field
- Wishlist toggle
- Seller request supports selecting multiple photos and optional video URL
- Admin can configure seller WhatsApp number per product through the product edit action

## Important production notes
This package is still a browser-based frontend demo. It does **not** yet include a live Supabase project, secure Supabase Auth, database tables, Storage bucket, realtime subscriptions, payment gateway, or server-side authorization. The current prototype persists data in browser localStorage. Large image galleries can exceed browser storage quotas; production photo galleries must upload files to Supabase Storage and store only their URLs in the database. Do not deploy the demo admin password mechanism as production security.

## Run locally
Open `index.html` with a local static server (for example `npx serve .`) or deploy the folder to Vercel. Keep `index.html`, `app.js`, and `styles.css` in the same directory.

## Suggested next production step
Connect Supabase Auth + Postgres + Storage, add row-level security policies for customer/seller/admin roles, and move admin privileges into server-verified role claims / protected server functions.
