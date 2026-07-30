# syntax=docker/dockerfile:1
# Latent Write marketing site: a Vite build served as static files by nginx.
#
# Unlike stm-page (a Next.js server), this site compiles to plain HTML, CSS, JS
# and images. There is no runtime to keep alive, so the final image is nginx
# plus a directory, and it needs no Node in production at all.

# ---- build: compile the site to dist/ ---------------------------------------
FROM node:22-alpine AS build
RUN apk add --no-cache libc6-compat
WORKDIR /app

# .npmrc points the @stephantechlab scope at GitHub Packages. It holds NO
# secret; the token arrives separately as a BuildKit secret below.
COPY package.json package-lock.json .npmrc ./

# The @stephantechlab/* brand kit is PRIVATE. Authenticate `npm ci` with a
# BuildKit secret so the read:packages token is never written into an image
# layer: append the auth line for the install only, then strip it before the
# layer is committed. Same pattern as stm-page's Dockerfile, deliberately.
RUN --mount=type=secret,id=gh_token sh -euc '\
    if [ -s /run/secrets/gh_token ]; then \
      printf "//npm.pkg.github.com/:_authToken=%s\n" "$(cat /run/secrets/gh_token)" >> .npmrc; \
    fi; \
    npm ci; \
    sed -i "/_authToken/d" .npmrc'

COPY . .
RUN npm run build

# ---- run: nginx serving the built files -------------------------------------
FROM nginx:1.27-alpine AS runner

# The tunnel reaches this container over the compose network, so nginx only
# ever answers plain HTTP on :80. TLS terminates at the Cloudflare edge.
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

# nginx:alpine already ships a correct CMD and a non-root worker setup; the
# master needs root to bind :80 inside the container, which is normal and
# stays inside the container's own namespace.
