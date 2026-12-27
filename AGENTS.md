# notify-api

Express 4 service. `POST /notify` forwards `{orderId, message}` to the partner at `PARTNER_URL` with axios.

## Run and test

```sh
npm ci            # install the exact versions in package-lock.json
PORT=3000 PARTNER_URL=http://127.0.0.1:4000/messages npm start
npm test          # node:test suite
```

- `GET /health` returns `{"status":"ok"}`.
- Environment: `PORT` (default 3000), `PARTNER_URL` (partner endpoint). Tests start their own fake partner.
- The service only uses files inside this folder.

## Rules

- A security fix must not change what customers see: same routes, status codes, and response bodies.
- Use the smallest version change that fixes the finding (patch before minor, minor before major).
- Do not write exploit code.
- Never push to main. Open a pull request from a branch instead.
