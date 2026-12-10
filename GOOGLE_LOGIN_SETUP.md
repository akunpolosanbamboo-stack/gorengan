# Setup Login / Daftar dengan Google

Tombol "Continue with Google" otomatis muncul di halaman login kalau client id + secret sudah diisi.
Login pertama kali dengan Google = otomatis terdaftar (kredit awal 20, sama seperti daftar biasa).

## 1. Buat kredensial di Google Cloud Console
1. https://console.cloud.google.com -> buat project (atau pilih yang ada).
2. APIs & Services -> OAuth consent screen -> isi nama app + email -> scope default (email, profile, openid) sudah cukup.
   Kalau status masih "Testing", tambahkan email yang boleh login di "Test users" (atau klik Publish app).
3. APIs & Services -> Credentials -> Create credentials -> OAuth client ID -> Application type: **Web application**.
4. **Authorized redirect URIs** (harus PERSIS sama, termasuk http/https dan port):
   - Lokal : `http://localhost:25571/auth/google/callback`
   - Online: `https://domain-kamu.com/auth/google/callback`
5. Simpan, salin **Client ID** dan **Client secret**.

## 2. Isi konfigurasi (pilih salah satu)
**A. Environment variable**
```
GOOGLE_CLIENT_ID=xxxx.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-xxxx
PUBLIC_BASE_URL=https://domain-kamu.com      # opsional, wajib kalau di belakang proxy/tunnel
```
**B. File** `google_oauth.json` di folder yang sama dengan `app.py` (lihat `google_oauth.example.json`).

Restart `app.py` setelah mengisi.

## Catatan
- `PUBLIC_BASE_URL` / `base_url` menentukan redirect URI. Kalau error `redirect_uri_mismatch`, isinya belum sama dengan yang didaftarkan di Google.
- Port default panel 25571 (ubah dengan env `PORT`).
- Akun Google yang email-nya belum terverifikasi ditolak.
- Akun lama (daftar pakai username/password) tidak otomatis tertaut ke Google; Google membuat akun baru dengan username dari email.
- Jangan commit `google_oauth.json` / client secret ke repo publik.
