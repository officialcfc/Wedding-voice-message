# Overview

This is a full-stack wedding voice message application built with React, Express, and local file storage. The application allows wedding guests to record and upload voice messages through a beautiful wedding-themed interface. Voice recordings are stored locally on the server with metadata managed through in-memory storage, and the celebrant can download all messages individually or as a ZIP archive.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Library**: Shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with custom wedding-themed color variables
- **State Management**: TanStack Query for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Audio Recording**: Native Web Audio API with MediaRecorder for voice capture

## Backend Architecture
- **Server**: Express.js with TypeScript
- **Database ORM**: Drizzle ORM with PostgreSQL dialect
- **File Upload**: Multer for handling multipart form data
- **Development**: Hot module replacement with Vite in development mode
- **Build**: ESBuild for production bundling

## Data Storage
- **Voice Messages**: In-memory storage for metadata including filename, file size, duration, MIME type, guest names
- **File Storage**: Local uploads directory for permanent voice message storage
- **Download Features**: Individual file downloads and bulk ZIP download functionality
- **Admin Interface**: Password-protected admin page at /admin for message management (default password: "wedding2024")
- **Guest Names**: Optional guest name input field that saves with each voice message

## Audio Processing Pipeline
- **Recording Format**: WebM with Opus codec for optimal web compatibility
- **File Naming**: Timestamp-based naming convention for unique identification
- **Duration Tracking**: Client-side duration calculation during recording
- **Size Limits**: 50MB maximum file size limit via Multer configuration

## External Dependencies

### File Management
- **Multer**: File upload middleware for handling multipart form data
- **Archiver**: ZIP file creation for bulk downloads
- **Local File System**: Secure file storage in uploads directory

### UI & Styling
- **Unsplash/Pixabay**: Wedding imagery for carousel backgrounds
- **Google Fonts**: Playfair Display and Lato font families
- **Canvas Confetti**: Interactive celebration effects

### Development Tools
- **Replit Integration**: Development environment support with cartographer plugin
- **Error Handling**: Runtime error overlay for development debugging

The application follows a modern full-stack architecture with clear separation between frontend presentation, backend API logic, and external service integration, designed specifically for wedding events with an emphasis on user experience, reliable voice message capture, and secure admin access with password protection.