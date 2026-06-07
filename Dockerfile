# ------ Impliment multi-stage build ------
# Stage 1: Build the application

FROM node:22 AS github-builder

WORKDIR /GitHub/app

COPY package*.json ./

RUN npm install

COPY . .

# Stage 2: Create the final image

FROM node:22-slim

WORKDIR /GitHub/app

COPY --from=github-builder /GitHub/app ./

EXPOSE 3000

CMD ["npm", "start"]