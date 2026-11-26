FROM node:24-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
RUN npm install --no-save --include=optional lightningcss-linux-x64-musl@1.33.0
COPY . .
EXPOSE 5173
CMD ["npm", "run", "dev"]
