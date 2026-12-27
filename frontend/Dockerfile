FROM node:20-alpine AS build
WORKDIR /app
ARG API_URL=http://backend:4000
ENV API_URL=$API_URL
COPY package*.json ./
RUN npm ci --include=dev
COPY . .
RUN npm run build

FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app ./
EXPOSE 3000
CMD ["npm", "start"]
