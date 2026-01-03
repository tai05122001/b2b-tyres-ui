FROM node:20-alpine AS build
WORKDIR /app
ADD . .
RUN npm install && npm run build

FROM repository.sparkminds.net/common/nginx-nonroot
COPY --from=build /app/dist .
ADD ./config/nginx.conf  /etc/nginx/conf.d/default.conf
ADD ./config/config.conf /etc/nginx/nginx.conf