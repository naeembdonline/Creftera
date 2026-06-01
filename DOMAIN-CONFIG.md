# Domain Configuration - Craftera.bd

## Production URLs
- **Main Site**: https://craftera.bd
- **API Backend**: https://api.craftera.bd
- **B2B Portal**: https://wholesale.craftera.bd
- **Strapi Admin**: https://api.craftera.bd/admin

## Domain Redirects
- www.craftera.bd → craftera.bd
- craftera.co → craftera.bd
- api.craftera.co → api.craftera.bd
- wholesale.craftera.com → wholesale.craftera.bd

## SSL Certificates
Need SSL certificates for:
- craftera.bd
- www.craftera.bd
- api.craftera.bd
- wholesale.craftera.bd

## Nginx Configuration
Update Nginx configs to use new domains:
server {
    listen 80;
    server_name craftera.bd www.craftera.bd;
    return 301 https://craftera.bd$request_uri;
}
