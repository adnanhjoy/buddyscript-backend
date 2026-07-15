# BuddyScript - Social Feed Backend

A production-grade RESTful API backend for a social feed application, enabling users to create posts with image uploads, engage through likes, comments, and replies, and manage content with public/private visibility controls.

![Node.js](https://img.shields.io/badge/Node.js-339933?logo=node.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white)
![Mongoose](https://img.shields.io/badge/Mongoose-880000?logo=mongoose&logoColor=white)

---

## Live API

| Resource | URL |
|----------|-----|
| Base API URL | `https://buddyscript-omec.onrender.com/api/v1` |
| API Documentation | `https://buddyscript-omec.onrender.com/api/docs` |
| Repository | `https://github.com/adnanhjoy/buddyscript-backend` |

---

## Overview

BuddyScript is a social feed backend that provides the core infrastructure for a content-sharing platform. Users can register, create posts with images, and interact with content through a three-tier engagement system (likes, comments, and replies).

**Problem it solves:** Provides a complete, secure, and scalable backend for a social media feed where users share content and interact with each other's posts.


---

## Features

### Authentication & Authorization
- User registration with first name, last name, email, and password
- JWT-based login with short-lived access tokens and long-lived refresh tokens
- Token refresh via HTTP-only cookies or request body
- Logout with server-side refresh token revocation and cookie clearing
- Role-based authorization middleware (`user` role)
- Account lockout after 5 failed login attempts (15-minute lock duration)

### User Management
- User profile creation with default avatar
- Retrieve all users with pagination, sorting, search, and filters
- Retrieve single user profile
- Update user profile (name, email, password, avatar)
- Soft delete (deactivate account with timestamp)
- Permanent delete (hard delete from database)
- Self-update restrictions (users cannot change their own role)

### Post Management
- Create posts with text content and image upload
- Feed view showing all public posts + user's own private posts
- Single post retrieval with visibility enforcement
- Update post content, visibility, and image
- Delete post (owner-only enforcement)
- Sorted by newest first with pagination
- `isLiked` flag returned per post for the authenticated user

### Engagement System
- **Likes:** Toggle like/unlike on posts, comments, and replies
- **Comments:** Full CRUD on post comments with author-only edit/delete
- **Replies:** Threaded replies on comments with author-only edit/delete
- Like counts and reply counts maintained via atomic `$inc` operations
- Transactional cascade deletion (deleting a comment removes its replies and all associated likes)
- Paginated likers list for posts, comments, and replies
- `isLiked` flag returned per comment and reply in list views

### Image Upload
- Multer memory storage for multipart file uploads
- Server-side file type filtering (PNG, WebP, JPEG only)
- File size limit of 50 MB
- Upload to Cloudinary with folder organization
- Cloudinary streaming upload for performance

### Validation
- Zod schema validation on all request bodies, params, and query parameters
- Password complexity enforcement (uppercase, lowercase, number, special character)
- Post content length limits (5,000 characters)
- Comment and reply text limits (2,000 characters)

### API Documentation
- Swagger/OpenAPI 3.0 specification auto-generated from JSDoc annotations
- Swagger UI served at `/api/docs`
- Persisted authorization for testing in Swagger UI

### Logging
- Winston logger with colorized, timestamped console output
- Custom log levels (error, warn, info, debug)

### Error Handling
- Custom `ApiError` class with HTTP status codes and stack traces
- Global error handler middleware
- Mongoose `ValidationError` and `CastError` handling
- Standardized JSON error response format

### Security
- Helmet with Content Security Policy headers
- CORS with configurable origin and credentials
- Rate limiting on auth endpoints (15 requests per 15-minute window)
- Custom NoSQL injection sanitizer (strips `$` prefixes and `.` in keys)
- HTTP-only, Secure, SameSite cookies for tokens
- Refresh tokens stored as SHA-256 hashes in the database
- Password hashing with bcrypt (10 salt rounds)
- File type whitelist for uploads

---

## Tech Stack

| Category | Technology |
|----------|------------|
| Runtime | Node.js |
| Language | TypeScript |
| Framework | Express 5 |
| Database | MongoDB (Atlas / Local) |
| ODM | Mongoose 9 |
| Authentication | JWT (`jsonwebtoken`), bcrypt |
| Validation | Zod 4 |
| File Upload | Multer 2, Cloudinary 2 |
| API Documentation | swagger-jsdoc, swagger-ui-express |
| Logging | Winston |
| HTTP Status Codes | http-status |
| Compression | compression |
| Cookie Parsing | cookie-parser |
| Security Headers | Helmet |
| CORS | cors |
| Rate Limiting | express-rate-limit |
| Development Server | ts-node-dev |

---

## Project Structure

```
backend/
├── .env.example              # Environment variable template
├── .gitignore
├── package.json
├── tsconfig.json
│
└── src/
    ├── app.ts                # Express app setup, middleware registration, route mounting
    ├── server.ts             # Entry point: MongoDB connection + server start
    │
    ├── config/
    │   ├── index.ts          # Centralized environment variable loader
    │   └── cloudinary.ts     # Cloudinary SDK config + streaming upload helper
    │
    ├── docs/
    │   └── swagger.ts        # OpenAPI 3.0 spec generation and Swagger UI options
    │
    ├── errors/
    │   └── ApiError.ts       # Custom error class with statusCode and stack
    │
    ├── utils/
    │   ├── catchAsync.ts     # Async route handler wrapper (catches + forwards errors)
    │   ├── logger.ts         # Winston logger with custom levels and formatting
    │   ├── sendResponse.ts   # Standardized JSON response builder
    │   └── tokenGenerate.ts  # JWT access/refresh token generation, verification, hashing
    │
    └── app/
        ├── interface/
        │   └── index.d.ts    # Global Express Request type augmentation
        │
        ├── middleware/
        │   ├── authenticate.ts       # JWT auth + role authorization middleware
        │   ├── globalErrorhandle.ts  # Global error handler (ApiError, Mongoose errors)
        │   ├── multer.ts             # Multer config: memory storage, file filter, size limit
        │   ├── sanitizeRequest.ts    # NoSQL injection sanitizer for body, query, params
        │   └── validateRequest.ts    # Zod schema validation middleware
        │
        ├── routes/
        │   └── index.ts      # Central route aggregator mounting all module routes
        │
        └── modules/
            ├── auth/          # Authentication module
            │   ├── auth.controller.ts
            │   ├── auth.interface.ts
            │   ├── auth.routes.ts
            │   ├── auth.service.ts
            │   ├── auth.swagger.ts
            │   └── auth.validation.ts
            │
            ├── user/          # User management module
            │   ├── user.controller.ts
            │   ├── user.interface.ts
            │   ├── user.model.ts
            │   ├── user.routes.ts
            │   ├── user.service.ts
            │   ├── user.swagger.ts
            │   └── user.validation.ts
            │
            ├── post/          # Post management module
            │   ├── post.controller.ts
            │   ├── post.interface.ts
            │   ├── post.model.ts
            │   ├── post.routes.ts
            │   ├── post.service.ts
            │   ├── post.swagger.ts
            │   └── post.validation.ts
            │
            └── engagement/    # Likes, comments, replies module
                ├── engagement.controller.ts
                ├── engagement.interface.ts
                ├── engagement.model.ts
                ├── engagement.routes.ts
                ├── engagement.service.ts
                ├── engagement.swagger.ts
                └── engagement.validation.ts
```

---

## API Documentation

Swagger UI is available at `https://buddyscript-omec.onrender.com/api/docs` when the server is running. The documentation is auto-generated from JSDoc annotations in `*.swagger.ts` and `*.routes.ts` files.

**Available API tags:** User, Auth, Posts, Engagement

### Base URL

All API endpoints are prefixed with:

```
/api/v1
```

### Complete API Endpoints

#### Auth (`/api/v1/auth`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/auth/login` | No | Login with email and password |
| `POST` | `/auth/refresh-token` | No | Refresh access token via cookie or body |
| `POST` | `/auth/logout` | No | Revoke refresh token and clear cookies |

#### User (`/api/v1/user`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/user/create` | No | Register a new user account |
| `GET` | `/user/` | Yes | Get all users (paginated, searchable) |
| `GET` | `/user/:id` | Yes | Get single user profile |
| `PATCH` | `/user/:id` | Yes | Update user profile |
| `DELETE` | `/user/:id` | Yes | Soft delete (deactivate) user |
| `DELETE` | `/user/:id/permanent` | Yes | Permanently delete user |

#### Post (`/api/v1/posts`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/posts/` | Yes | Create post (multipart: `content`, `image`, `visibility`) |
| `GET` | `/posts/` | Yes | Get all posts (feed: public + own private) |
| `GET` | `/posts/:postId` | Yes | Get single post with visibility check |
| `PUT` | `/posts/:postId` | Yes | Update post (content, visibility, image) |
| `DELETE` | `/posts/:postId` | Yes | Delete post (owner only) |

#### Engagement (`/api/v1/engagement`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/engagement/posts/:postId/like` | Yes | Toggle like on a post |
| `GET` | `/engagement/posts/:postId/likes` | Yes | Get paginated likers of a post |
| `POST` | `/engagement/posts/:postId/comments` | Yes | Create a comment on a post |
| `GET` | `/engagement/posts/:postId/comments` | Yes | Get paginated comments on a post |
| `PUT` | `/engagement/comments/:commentId` | Yes | Update a comment (author only) |
| `DELETE` | `/engagement/comments/:commentId` | Yes | Delete a comment + replies + likes (author only) |
| `POST` | `/engagement/comments/:commentId/like` | Yes | Toggle like on a comment |
| `GET` | `/engagement/comments/:commentId/likes` | Yes | Get paginated likers of a comment |
| `POST` | `/engagement/comments/:commentId/replies` | Yes | Create a reply on a comment |
| `GET` | `/engagement/comments/:commentId/replies` | Yes | Get paginated replies on a comment |
| `PUT` | `/engagement/replies/:replyId` | Yes | Update a reply (author only) |
| `DELETE` | `/engagement/replies/:replyId` | Yes | Delete a reply + likes (author only) |
| `POST` | `/engagement/replies/:replyId/like` | Yes | Toggle like on a reply |
| `GET` | `/engagement/replies/:replyId/likes` | Yes | Get paginated likers of a reply |

#### Root (`/`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/` | No | Health check (returns server status) |

---

## Authentication

### Flow

1. **Registration** (`POST /user/create`): User submits name, email, password. Password is hashed with bcrypt (10 rounds). A JWT access token is returned. A refresh token is generated, SHA-256 hashed, and stored in the database. The refresh token is set as an HTTP-only cookie.

2. **Login** (`POST /auth/login`): Credentials are verified against the database. On success, a new token pair is issued. Failed attempts are tracked; after 5 consecutive failures, the account is locked for 15 minutes.

3. **Token Refresh** (`POST /auth/refresh-token`): The refresh token is read from the `refreshToken` cookie or request body. It is verified, then its SHA-256 hash is matched against the stored hash in the database. A new token pair is issued. The old refresh token is replaced.

4. **Logout** (`POST /auth/logout`): The refresh token is removed from the database and both `auth` and `refreshToken` cookies are cleared.

### Token Details

| Property | Access Token | Refresh Token |
|----------|-------------|---------------|
| Secret | `JWT_ACCESS_SECRET` | `JWT_REFRESH_SECRET` |
| Default Expiry | 15 minutes | 7 days |
| Algorithm | HS256 | HS256 |
| Storage | HTTP-only cookie (`auth`) + Bearer header | HTTP-only cookie (`refreshToken`) |
| DB Storage | Not stored | SHA-256 hash stored in User document |

### Cookie Configuration

| Option | Value |
|--------|-------|
| `httpOnly` | `true` |
| `secure` | `true` in production |
| `sameSite` | `lax` (auth flow) / `strict` (registration) |
| `path` | `/` |

### Authorization

Role-based authorization via the `authorize()` middleware. Currently supports the `user` role. The `authenticate` middleware extracts the JWT from cookies (`auth`) or the `Authorization: Bearer <token>` header.

---

## Database

### Database

MongoDB (Atlas or local instance), connected via Mongoose 9.

### Models & Schema Design

#### User

| Field | Type | Constraints |
|-------|------|-------------|
| `firstName` | String | Required, 2-50 chars, trimmed |
| `lastName` | String | Required, 2-50 chars, trimmed |
| `email` | String | Required, unique, lowercase, indexed |
| `password` | String | Required, min 8 chars, `select: false` |
| `role` | String | Enum: `["user"]`, default: `"user"`, indexed |
| `avatar` | String | Default avatar URL |
| `isActive` | Boolean | Default: `true`, indexed |
| `isEmailVerified` | Boolean | Default: `false` |
| `refreshToken` | String | SHA-256 hash, `select: false` |
| `refreshTokenExpiry` | Date | `select: false` |
| `lastLogin` | Date | Set on successful login |
| `loginAttempts` | Number | Default: `0`, `select: false` |
| `lockUntil` | Date | `select: false` |
| `deletedAt` | Date | Soft delete timestamp |

**Indexes:** `(email, isActive)`, `(role, isActive)`

#### Post

| Field | Type | Constraints |
|-------|------|-------------|
| `content` | String | Required, max 5000 chars, trimmed |
| `image` | String | Default: `""` |
| `author` | ObjectId | Ref: `User`, required, indexed |
| `visibility` | String | Enum: `["public", "private"]`, default: `"public"`, indexed |
| `likeCount` | Number | Default: `0` |
| `commentCount` | Number | Default: `0` |

**Indexes:** `(author, createdAt DESC)`, `(visibility, createdAt DESC)`, `(createdAt DESC)`

#### Comment

| Field | Type | Constraints |
|-------|------|-------------|
| `text` | String | Required, max 2000 chars, trimmed |
| `author` | ObjectId | Ref: `User`, required, indexed |
| `post` | ObjectId | Ref: `Post`, required |
| `likeCount` | Number | Default: `0` |
| `replyCount` | Number | Default: `0` |

**Indexes:** `(post, createdAt DESC)`

#### Reply

| Field | Type | Constraints |
|-------|------|-------------|
| `text` | String | Required, max 2000 chars, trimmed |
| `author` | ObjectId | Ref: `User`, required, indexed |
| `comment` | ObjectId | Ref: `Comment`, required |
| `likeCount` | Number | Default: `0` |

**Indexes:** `(comment, createdAt DESC)`

#### Like

| Field | Type | Constraints |
|-------|------|-------------|
| `user` | ObjectId | Ref: `User`, required |
| `targetType` | String | Enum: `["post", "comment", "reply"]`, required |
| `targetId` | ObjectId | Required |

**Indexes:** `(user, targetType, targetId)` UNIQUE, `(targetType, targetId)`

### Entity Relationships

```
User ──< Post       (1:N)   Post.author → User._id
User ──< Comment    (1:N)   Comment.author → User._id
User ──< Reply      (1:N)   Reply.author → User._id
User ──< Like       (1:N)   Like.user → User._id
Post ──< Comment    (1:N)   Comment.post → Post._id
Post ──< Like       (1:N)   Like.targetId (targetType=post)
Comment ──< Reply   (1:N)   Reply.comment → Comment._id
Comment ──< Like    (1:N)   Like.targetId (targetType=comment)
Reply ──< Like      (1:N)   Like.targetId (targetType=reply)
```


## Error Handling

### Global Error Handler

The `globalErrorhandle` middleware catches all errors and returns a consistent JSON response:

- **ApiError:** Returns the custom status code and message
- **Mongoose ValidationError:** Returns 400 with combined field error messages
- **Mongoose CastError:** Returns 400 with type mismatch details
- **Unknown errors:** Returns 500 with the original error message

### Response Format

```json
{
  "success": false,
  "statusCode": 400,
  "message": "Validation Error",
  "errors": [
    {
      "field": "body.email",
      "message": "Invalid email format"
    }
  ]
}
```

### Validation Error Response

```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [
    { "field": "body.email", "message": "Invalid email format" },
    { "field": "body.password", "message": "Password must be at least 8 characters" }
  ]
}
```

### Not Found Response

```json
{
  "success": false,
  "statusCode": 404,
  "path": "/api/v1/nonexistent",
  "message": "Route not found"
}
```

---

## API Response Format

### Success Response

```json
{
  "success": true,
  "statusCode": 200,
  "message": "Posts retrieved successfully",
  "meta": {
    "total": 42,
    "currentPage": 1,
    "limit": 10,
    "totalPage": 5
  },
  "data": [
    {
      "_id": "64f1a2b3c4d5e6f7a8b9c0d1",
      "content": "Hello world",
      "image": "",
      "author": {
        "_id": "64f1a2b3c4d5e6f7a8b9c0d2",
        "firstName": "John",
        "lastName": "Doe",
        "avatar": "https://res.cloudinary.com/..."
      },
      "visibility": "public",
      "likeCount": 5,
      "commentCount": 2,
      "isLiked": true,
      "createdAt": "2025-07-15T10:30:00.000Z",
      "updatedAt": "2025-07-15T10:30:00.000Z"
    }
  ]
}
```

### Single Resource Response

```json
{
  "success": true,
  "statusCode": 200,
  "message": "User retrieved successfully",
  "data": {
    "_id": "64f1a2b3c4d5e6f7a8b9c0d2",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "role": "user",
    "avatar": "https://res.cloudinary.com/...",
    "isActive": true,
    "lastLogin": "2025-07-15T10:30:00.000Z"
  }
}
```

---

## Environment Variables

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `PORT` | Server port | Yes | - |
| `NODE_ENV` | Environment (`development` / `production`) | Yes | - |
| `DATABASE_URL` | MongoDB connection URI | Yes | - |
| `CLIENT_URL` | Allowed CORS origin (frontend URL) | Yes | - |
| `JWT_ACCESS_SECRET` | Secret key for signing access tokens | Yes | - |
| `JWT_REFRESH_SECRET` | Secret key for signing refresh tokens | Yes | - |
| `JWT_ACCESS_EXPIRES` | Access token expiry (e.g., `15m`, `1h`) | No | `15m` |
| `JWT_REFRESH_EXPIRES` | Refresh token expiry (e.g., `7d`, `30d`) | No | `7d` |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name for image uploads | Yes | - |
| `CLOUDINARY_API_KEY` | Cloudinary API key | Yes | - |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret | Yes | - |

> **Warning:** Never commit `.env` files to version control. The `.env.example` file is provided as a template.

---

## Getting Started

### Prerequisites

- **Node.js** v18 or later
- **MongoDB** instance (local or [MongoDB Atlas](https://www.mongodb.com/atlas))
- **Cloudinary** account ([free tier](https://cloudinary.com/) available)

### Installation

```bash
git clone https://github.com/adnanhjoy/buddyscript-backend.git
cd buddyscript-backend
npm install
```

### Environment Setup

```bash
cp .env.example .env
```

Edit `.env` and fill in all required values:

```env
PORT=5000
NODE_ENV=development
DATABASE_URL=mongodb://localhost:27017/buddyscript
CLIENT_URL=http://localhost:3000
JWT_ACCESS_SECRET=your_access_secret_here
JWT_REFRESH_SECRET=your_refresh_secret_here
JWT_ACCESS_EXPIRES=15m
JWT_REFRESH_EXPIRES=7d
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```


### Running Development Server

```bash
npm run dev
```

The server starts with hot-reload via `ts-node-dev` at `http://localhost:5000`.

### Production Build

```bash
npm run build
npm start
```

---

## Available Scripts

| Script | Command | Description |
|--------|---------|-------------|
| `dev` | `ts-node-dev --respawn --transpile-only src/server.ts` | Start development server with hot-reload |
| `build` | `tsc` | Compile TypeScript to JavaScript in `dist/` |
| `start` | `node dist/server.js` | Start production server from compiled output |
| `test` | `echo "Error: no test specified" && exit 1` | Placeholder (no tests configured) |

---

## Architecture & Design Decisions

### Module-Based Architecture

The codebase follows a **modular monolith** pattern. Each domain (auth, user, post, engagement) is encapsulated in its own module with dedicated files for routes, controllers, services, interfaces, validations, models, and Swagger docs.

### Layer Separation

```
Route → Middleware (auth, validate, upload) → Controller → Service → Model
```

- **Routes:** Define HTTP endpoints and wire up middleware
- **Controllers:** Handle request/response, delegate to services
- **Services:** Contain all business logic and database operations
- **Models:** Mongoose schema definitions
- **Middleware:** Cross-cutting concerns (auth, validation, error handling)

### Key Design Decisions

1. **Dual JWT token system** - Short-lived access tokens (15 min) reduce the window of exposure. Long-lived refresh tokens (7 days) enable seamless session renewal without re-login.

2. **Refresh token hashing (SHA-256)** - Raw refresh tokens are never stored in the database. Only the hash is stored, preventing token theft from database compromise.

3. **Visibility enforcement at query level** - Feed queries use `$or [{ visibility: "public" }, { author: userId }]` so private posts of other users never leak.

4. **Soft delete for users** - Users are deactivated (`isActive: false`) rather than hard-deleted to preserve referential integrity with posts, comments, and likes.

5. **Polymorphic likes via `targetType` + `targetId`** - A single `Like` model supports likes on posts, comments, and replies through a discriminated reference pattern.

6. **Atomic counter updates** - `likeCount`, `commentCount`, and `replyCount` are maintained via `$inc` operations, avoiding read-modify-write races.

7. **Transactional cascade deletion** - Deleting a comment or reply uses MongoDB transactions to atomically remove all child entities (replies, likes) and update parent counters.

8. **Custom NoSQL sanitization** - A middleware layer strips MongoDB operators (`$`, `.`) from request payloads to prevent NoSQL injection attacks.

---

## Logging

Winston logger with custom levels and colorized console output:

```
2025-07-15 10:30:00 [info]: Server Running
2025-07-15 10:30:00 [info]: Database is connected
2025-07-15 10:30:00 [info]: Local: http://localhost:5000
2025-07-15 10:30:00 [info]: Docs:  http://localhost:5000/api/docs
```

Log levels: `error (0)`, `warn (1)`, `info (2)`, `debug (3)`

---

## Performance Optimizations

| Optimization | Implementation |
|-------------|---------------|
| **Database Indexes** | Compound indexes on frequently queried fields (author+date, visibility+date, user+targetType+targetId) |
| **Pagination** | All list endpoints support `page` and `limit` query parameters |
| **Query Optimization** | `.lean()` used for read-only queries to skip Mongoose document hydration |
| **Compression** | gzip/deflate compression via `compression` middleware |
| **Atomic Operations** | `$inc` for counter updates avoids read-modify-write contention |
| **Selective Field Projection** | Sensitive fields (`password`, `refreshToken`, `loginAttempts`) excluded by default via `select: false` |
| **Parallel Queries** | `Promise.all` used where independent queries can run concurrently |

---

## Author

**Adnan Hossain**
- Email: adnanwebdevs@gmail.com
- GitHub: [adnanhjoy](https://github.com/adnanhjoy)

---
