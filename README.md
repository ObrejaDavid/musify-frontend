# Musify - Music Streaming Application

A full-stack music streaming platform with Angular frontend and .NET backend, featuring real-time audio playback, playlist management, and smart recommendations.

## Tech Stack

**Frontend:**
- Angular 19.2 + TypeScript 5.7
- Angular Material 19.2
- RxJS for state management
- Google OAuth integration

**Backend:**
- .NET Web API (Azure hosted)
- JWT authentication

## Key Features

- Audio player with queue management, shuffle, and repeat
- Playlist CRUD operations with public/private visibility
- Smart song recommendations
- Search functionality (songs, artists, albums)
- User authentication (JWT + Google OAuth)
- Admin dashboard for content management
- Responsive design (mobile, tablet, desktop)

## Quick Start

```bash
# Install dependencies
npm install

# Run development server
ng serve

```

Access at `http://localhost:4200`

## Project Structure

```
src/app/
├── components/    # UI components (home, playlists, admin, etc.)
├── services/      # Business logic (audio, queue, auth, API)
├── models/        # TypeScript interfaces
├── guards/        # Route protection (auth, admin)
├── interceptors/  # HTTP interceptor for JWT tokens
└── config/        # Routes and app configuration
```

## Core Services

- **AudioService**: Playback control and state management
- **QueueService**: Song queue with shuffle/repeat logic
- **PlaylistService**: Playlist CRUD operations
- **AuthService**: JWT + Google OAuth authentication
- **RecommendationService**: Smart song suggestions