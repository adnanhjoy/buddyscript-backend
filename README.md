# BuddyScript - Social Feed Backend

A RESTful API backend for a social feed application where users can create, view, update, and delete posts with image upload support and public/private visibility.

## Tech Stack

- **Runtime:** Node.js with TypeScript
- **Framework:** Express 5
- **Database:** MongoDB with Mongoose
- **Authentication:** JWT (access + refresh token)
- **Image Upload:** Multer + Cloudinary
- **Validation:** Zod
- **API Docs:** Swagger UI

## Features

### Authentication & Authorization
- User registration (first name, last name, email, password)
- Login with JWT access and refresh tokens
- Password hashing with bcrypt
- Role-based access control (user, admin, superadmin)

### Post Management
- Create posts with text content and optional image upload
- View all public posts + own private posts (feed)
- View single post with visibility enforcement
- Update post content, visibility, and image
- Delete post (owner only, admins can delete any)
- Posts sorted by newest first with pagination

### Visibility
- **Public posts:** Visible to all authenticated users
- **Private posts:** Visible only to the author

## Getting Started

### Prerequisites

- Node.js (v18+)
- MongoDB instance (local or Atlas)
- Cloudinary account (for image uploads)

### Installation

```bash
git clone https://github.com/adnanhjoy/buddyscript-backend.git
cd buddyscript-backend
npm install
```

### Environment Variables

Copy `.env.example` to `.env` and fill in:

```env
PORT=5000
DATABASE_URL=mongodb://localhost:27017/buddyscript
JWT_ACCESS_SECRET=your_access_secret
JWT_REFRESH_SECRET=your_refresh_secret
JWT_ACCESS_EXPIRES=15m
JWT_REFRESH_EXPIRES=7d
SUPERADMIN_EMAIL=admin@example.com
SUPERADMIN_PASSWORD=Admin@123
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

### Run

```bash
# Development
npm run dev

# Build
npm run build

# Production
npm start
```

API docs available at `http://localhost:5000/api/docs`.

## API Endpoints

### Auth

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/auth/login` | Login |
| POST | `/api/v1/user/create` | Register |
| POST | `/api/v1/user/refresh-token` | Refresh access token |

### Posts (protected)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/posts` | Create post (multipart: content, image, visibility) |
| GET | `/api/v1/posts` | Get all posts (feed) |
| GET | `/api/v1/posts/:postId` | Get single post |
| PUT | `/api/v1/posts/:postId` | Update post |
| DELETE | `/api/v1/posts/:postId` | Delete post |

## Database Design

### User
```
firstName, lastName, email, password, role, avatar,
isActive, isEmailVerified, refreshToken, lastLogin, timestamps
```

### Post
```
content, image, author (ref: User), visibility (public|private), timestamps
```

Indexes: `(author, createdAt)`, `(visibility, createdAt)`, `(createdAt)`

## Project Structure

```
src/
  config/          - Environment and Cloudinary config
  docs/            - Swagger setup
  errors/          - Custom error class
  utils/           - catchAsync, sendResponse, logger, token helpers
  app/
    middleware/     - Auth, validation, multer, error handler
    modules/
      auth/        - Login controller, service, routes
      user/        - User CRUD, registration, token refresh
      post/        - Post CRUD, feed, visibility
    routes/        - Route aggregator
```

## Design Decisions

1. **Visibility enforcement at query level** - Feed queries use `$or` to return public posts + the user's own posts, so private posts never leak to other users.
2. **Image upload is optional** - Posts can be text-only. Images are uploaded to Cloudinary and stored as URLs.
3. **Soft delete for users** - Users are deactivated (`isActive: false`) rather than hard-deleted to preserve referential integrity.
4. **Refresh token hashing** - Refresh tokens are bcrypt-hashed before storage to prevent token theft from DB compromise.
5. **Zod validation** - Request validation at the middleware layer before reaching controllers.
