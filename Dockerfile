# Imagen de producción: el servidor de server/production.ts con la app compilada.
# Node 26 ejecuta el TypeScript del servidor sin compilarlo.

# --- Construcción: dependencias completas, build y tests ---
FROM node:26.13.1-alpine3.24 AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
# Si un test falla, la imagen no se construye y no se publica nada roto.
RUN npm run build && npm test

# --- Producción: solo lo que se ejecuta, sin node_modules ---
FROM node:26.13.1-alpine3.24
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000

# package.json hace falta para que Node lea el servidor como módulo ES.
COPY --from=build /app/package.json ./
COPY --from=build /app/dist ./dist
COPY --from=build /app/server/fakeApi.ts /app/server/products.ts /app/server/production.ts ./server/
COPY --from=build /app/server/images ./server/images

# El usuario node viene en la imagen oficial: el proceso no corre como root.
USER node
EXPOSE 3000

# HEAD y no GET: en los registros se distingue a simple vista de las consultas reales.
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/api/product',{method:'HEAD'}).then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"

# node directamente, sin npm en medio, para que reciba la señal de parada de Docker.
CMD ["node", "server/production.ts"]
