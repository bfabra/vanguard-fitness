# Vanguard Fitness Backend API

## Endpoints

### Auth
- `POST /api/auth/login` — Login, returns JWT
  - Body: `{ username, password }`
  - Response: `{ token, user }`

### Dashboard
- `GET /api/dashboard` — Dashboard data (requires JWT)
  - Header: `Authorization: Bearer <token>`
  - Response: `{ stats, message }`

### Users (admin only)
- `GET /api/users` — List users (admin role required)
  - Header: `Authorization: Bearer <token>`
  - Response: `[{ id, username, role }]`

## Roles
- `admin`: acceso total
- `user`: acceso limitado

## JWT
- Enviar el token en el header `Authorization: Bearer <token>`

## Variables de entorno
- `JWT_SECRET`: clave secreta para firmar tokens
- `PORT`: puerto del backend
