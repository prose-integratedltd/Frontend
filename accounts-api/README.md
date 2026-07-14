# Accounts API — Session-Cookie Auth (Django + DRF)

Production-ready accounts service: session-cookie authentication (no auth
tokens), email+password login, full CRUD on accounts, and a forgot/reset
password flow that emails a link. Built for a React SPA running on a
different port/origin (e.g. Vite on `localhost:5173`).

Verified end-to-end in this environment: register → auto-login → logout →
login → forgot-password → reset-confirm → login with new password. All
green.

## 1. Setup

```bash
pip install -r requirements.txt
cp .env.example .env          # edit DJANGO_SECRET_KEY, DATABASE_URL, etc.
python manage.py migrate
python manage.py createsuperuser   # optional, for /admin/ and staff-only endpoints
python manage.py runserver
```

For local dev without Postgres, set `DATABASE_URL=sqlite:///db.sqlite3` in `.env`.

## 2. Why session cookies instead of tokens

- `SessionAuthentication` is the only class in `DEFAULT_AUTHENTICATION_CLASSES`.
- Django issues a `sessionid` cookie on login; the browser sends it automatically
  on every request — no `Authorization: Bearer ...` header, no token storage in
  `localStorage` (which is XSS-exposed).
- Because it's cookie-based, Django enforces CSRF protection on every unsafe
  method (POST/PUT/PATCH/DELETE). The frontend must fetch a CSRF cookie once
  and echo it back as a header — see section 4.

## 3. Endpoints

All routes are under `/api/v1/`.

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/auth/csrf/` | Public | Sets the `csrftoken` cookie. Call once on app load. |
| POST | `/auth/register/` | Public | Create an account `{email, password, password_confirm, first_name, last_name}`. Logs the user in. |
| POST | `/auth/login/` | Public | `{email, password, remember?}` → sets `sessionid` cookie. |
| POST | `/auth/logout/` | Session | Clears the session. |
| GET | `/auth/me/` | Session | Current user's profile. |
| PATCH / PUT | `/auth/me/` | Session | Update own profile (email, staff flag, verified are read-only here). |
| DELETE | `/auth/me/` | Session | Soft-delete (deactivate) own account + logout. |
| POST | `/auth/me/change-password/` | Session | `{old_password, new_password, new_password_confirm}`, keeps session alive. |
| POST | `/auth/password-reset/` | Public | `{email}` → emails a reset link. Always 200 (no user enumeration). |
| POST | `/auth/password-reset/confirm/` | Public | `{uid, token, new_password, new_password_confirm}`. |
| GET / POST | `/users/` | Staff only | List / create any account. |
| GET / PATCH / PUT / DELETE | `/users/{id}/` | Staff, or the account owner | Full CRUD. Non-staff can only touch their own row (enforced by `IsAdminOrSelf` + queryset scoping). |

`DELETE` on both `/auth/me/` and `/users/{id}/` is a **soft delete**
(`is_active = False`) rather than a row delete, so FK-linked data (jobs,
orders, audit trail) isn't orphaned. Swap `perform_destroy` for a real
`instance.delete()` if you want hard deletes.

## 4. React integration notes

```js
// api.js — axios instance
const api = axios.create({
  baseURL: "http://localhost:8000/api/v1",
  withCredentials: true, // REQUIRED — sends/receives sessionid + csrftoken cookies
});

// Read the csrftoken cookie and attach it to every unsafe request
function getCookie(name) {
  const match = document.cookie.match(new RegExp(`(^| )${name}=([^;]+)`));
  return match ? match[2] : null;
}
api.interceptors.request.use((config) => {
  if (["post", "put", "patch", "delete"].includes(config.method)) {
    config.headers["X-CSRFToken"] = getCookie("csrftoken");
  }
  return config;
});

// On app boot, before any login attempt:
await api.get("/auth/csrf/");
```

Login flow: `GET /auth/csrf/` → `POST /auth/login/` → the app now has a
`sessionid` cookie and can call `GET /auth/me/`.

Reset-password flow: your React route `/reset-password/:uid/:token` reads
those two params from the URL (they come from the emailed link, built from
`FRONTEND_URL` in settings) and posts them plus the new password to
`/auth/password-reset/confirm/`.

## 5. Cookie/CORS behavior by environment

`config/settings.py` switches cookie `SameSite`/`Secure` automatically based
on `DEBUG`:

- **Dev** (`DEBUG=True`): `SameSite=Lax`, `Secure=False` — works over plain
  `http://localhost` across the :5173/:8000 port difference.
- **Prod** (`DEBUG=False`): `SameSite=None`, `Secure=True`, HSTS, SSL
  redirect — required once the frontend and backend live on different
  domains, since that's a genuine cross-site request and the browser will
  drop the cookie without `SameSite=None; Secure` (and everything must be
  HTTPS, or `Secure` cookies won't be sent at all).

`CORS_ALLOWED_ORIGINS` / `CSRF_TRUSTED_ORIGINS` currently include
`http://localhost:5173`. Add your staging/production frontend URL(s) to both
lists (comma-separated in `.env`) before deploying.

## 6. Security choices worth knowing about

- Custom `User` model, **email is the username field** — no separate
  username. UUID primary key (harder to enumerate than sequential IDs).
- Login and password-reset-request are throttled (`10/min`, `5/min`,
  keyed by submitted email + IP) to blunt brute-force/credential-stuffing.
- Password-reset tokens (`PASSWORD_RESET_TIMEOUT = 3 hours`) are Django's
  built-in signed, single-use `PasswordResetTokenGenerator` — they embed a
  hash of the user's password, so any successful reset (or the user
  changing their password another way) invalidates old links automatically.
- The reset-request endpoint always returns the same 200 response whether
  or not the email exists, to prevent account enumeration.
- `update_session_auth_hash()` is called after a password change so the
  user isn't booted from their current session, while any *other* device's
  session invalidates the next time it uses Django's default hasher check.
- Django's standard password validators are on (`AUTH_PASSWORD_VALIDATORS`)
  — min length 10, no common passwords, no all-numeric, no
  username/email similarity.

## 7. Project layout

```
config/            # Django project (settings, root urls)
accounts/
  models.py         # custom User (email login, UUID pk)
  managers.py        # UserManager (create_user/create_superuser via email)
  serializers.py     # register / user / login / password (change+reset) serializers
  permissions.py      # IsAdminOrSelf
  throttles.py         # login + password-reset rate limiting
  views.py               # all endpoints described above
  urls.py                 # /auth/* + /users/ router
  admin.py                 # Django admin registration
  templates/accounts/password_reset_email.html   # optional HTML email
requirements.txt
.env.example
```
