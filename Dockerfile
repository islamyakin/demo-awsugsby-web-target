# KarcisUrang target image: one image for every lab target, told apart only by env
# (DATABASE_URL, TARGET_ID, TARGET_FLAG). kud-agent runs it read-only with every capability dropped.
FROM node:24-alpine AS build
WORKDIR /src
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

FROM node:24-alpine
# /api/ping shells out to ping; it works without NET_RAW through the ping_group_range sysctl the agent sets
RUN apk add --no-cache iputils-ping
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=0.0.0.0 PORT=3000
COPY --from=build /src/.next/standalone ./
COPY --from=build /src/.next/static ./.next/static
COPY --from=build /src/public ./public
COPY --from=build /src/scripts ./scripts
COPY --from=build /src/db ./db
COPY --from=build /src/node_modules/pg ./node_modules/pg
COPY docker-entrypoint.sh /usr/local/bin/
USER node
EXPOSE 3000
HEALTHCHECK --interval=5s --timeout=3s --start-period=60s CMD wget -qO /dev/null http://127.0.0.1:3000/ || exit 1
ENTRYPOINT ["docker-entrypoint.sh"]
