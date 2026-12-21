# Frontend: build the Vite app, then serve it with nginx (which also proxies /api to the backend).

FROM node:22-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY . .
# Same-origin API path; nginx forwards /api to the backend container.
ENV VITE_API_URL=/api/v1
RUN npm run build


FROM nginx:1.27-alpine
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
