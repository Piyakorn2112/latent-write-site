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

# The @stephantechlab/* brand kit is PRIVATE. Authenticate the install with a
# BuildKit secret so the read:packages token is never written into an image
# layer: append the auth line for the install only, then strip it before the
# layer is committed. Same pattern as stm-page's Dockerfile, deliberately.
#
# ★ `npm install`, not `npm ci`, and the reason is specific rather than lazy.
# Rolldown (Vite 8's bundler) ships per-platform native bindings as OPTIONAL
# deps. On macOS npm resolves the darwin binding; on linux it takes the
# wasm32-wasi path, which pulls @napi-rs/wasm-runtime and its own
# @emnapi/core + @emnapi/runtime. A lockfile generated on this project's
# development machine therefore genuinely does not describe the linux tree, and
# `npm ci` refuses it outright: "Missing: @emnapi/core@1.11.3 from lock file".
# `npm install --package-lock-only --os=linux --cpu=x64` was tried and did not
# re-resolve the optionals, and generating the lockfile inside this image on
# every commit would defeat the point of committing one.
#
# So the lockfile still pins every version it knows; npm is only permitted to
# add the platform binaries it cannot know about from a Mac. If this ever needs
# to be `ci` again, the fix is to generate the lockfile on linux, not to fight
# the resolver here.
RUN --mount=type=secret,id=gh_token sh -euc '\
    if [ -s /run/secrets/gh_token ]; then \
      printf "//npm.pkg.github.com/:_authToken=%s\n" "$(cat /run/secrets/gh_token)" >> .npmrc; \
    fi; \
    npm install --no-audit --no-fund; \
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
