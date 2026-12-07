# RP AdBuilder (Licensed) — Integration & Single-Device Binding Notes

- **Backend API:** Connects to Vivasvan License Manager Edge Functions via `VITE_LICENSE_API_URL`. Production builds fail closed if `VITE_LICENSE_API_URL` is missing or points to localhost.
- **Bundle Protection:** The formatting engine and official datasets live exclusively in Vivasvan License Manager (`supabase/functions/_shared/adEngine/`) and are served only after server-side license & session verification via `/functions/v1/protected-ad-catalog` and `/functions/v1/protected-ad-generate`.
- **Strict Single-Device Binding (`max_devices = 1`):**
  - Every request includes `x-device-id` matching the installation identifier created on first activation (`rpad_browser_install_id`).
  - Activating the same key from a second browser installation is rejected with `DEVICE_LIMIT_REACHED`.
  - Clicking **Deactivate** ends the local session (`rpad_license_session`) cleanly on the backend without releasing the device binding; only an administrator calling **Reset Devices** can clear the binding, which also invalidates all prior sessions without resetting `first_activated_at`.
- **Browser Device Identification Limitations:**
  - Web browsers cannot access tamper-resistant motherboard/TPM/CPU hardware IDs. `rpad_browser_install_id` is stored in `localStorage`.
  - Clearing browser storage/cookies, using incognito/private windows, or switching browsers creates a new installation identifier and is rejected until an administrator resets device bindings.
