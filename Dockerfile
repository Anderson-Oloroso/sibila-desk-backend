FROM node:20-slim AS base

WORKDIR /app

COPY package*.json ./

FROM base AS dev

RUN npm install

COPY src ./src
COPY database ./database

USER node

EXPOSE 3000

CMD ["./node_modules/.bin/nodemon", "--legacy-watch", "--watch", "src", "--ext", "js,json", "src/server.js"]

FROM base AS prod

RUN npm install --omit=dev

COPY src ./src
COPY database ./database

USER node

EXPOSE 3000

CMD ["node", "src/server.js"]
