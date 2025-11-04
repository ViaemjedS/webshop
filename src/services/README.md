# API Services Implementation

This document provides an overview of the implemented Axios configuration and API service layer for the membership shopping website.

## Overview

The API service layer provides a robust foundation for handling HTTP requests with authentication, error handling, and token management. It includes:

- Configured Axios instance with interceptors
- Comprehensive AuthService for user authentication
- Token management utilities
- Error handling and retry logic
- Comprehensive unit tests

## Components

### 1. Axios Configuration (`src/lib/axios.ts`)

**Features:**
- Pre-configured Axios instance with base URL and timeout
- Token management utilities for JWT tokens
- Request/response interceptors setup
- Utility functions for API requests

**Key Functions:**
- `createApiClient()` - Creates configured Axios instance
- `tokenManager` - Utilities for token storage and validation
- `createApiRequest()` - Type-safe API request wrapper

### 2. Authentication Interceptors (`src/interceptors/authInterceptor.ts`)

**Features:**
- Automatic token attachment to requests
- Token refresh on 401 errors
- Comprehensive error handling for different HTTP status codes
- Request/response logging in development
- Automatic redirect to login on authentication failure

**Interceptors:**
- `authRequestInterceptor` - Adds auth headers and request metadata
- `authRequestErrorInterceptor` - Handles request errors
- `authResponseInterceptor` - Processes successful responses
- `authResponseErrorInterceptor` - Handles response errors with retry logic

### 3. AuthService (`src/services/AuthService.ts`)

**Features:**
- Complete authentication flow (login, register, logout)
- Token refresh management
- Password change and reset functionality
- Email verification
- Role-based access control
- Session management

**Methods:**
- `login(credentials)` - User login with token storage
- `register(userData)` - User registration
- `logout()` - Secure logout with token cleanup
- `getCurrentUser()` - Get authenticated user info
- `refreshToken()` - Refresh expired tokens
- `changePassword()` - Change user password
- `isAuthenticated()` - Check authentication status
- `hasRole(role)` - Role-based access control

## Error Handling

The system provides comprehensive error handling:

### Network Errors
- Automatic detection of network connectivity issues
- User-friendly error messages in Chinese
- Retry mechanisms for failed requests

### HTTP Status Codes
- **400 Bad Request** - Invalid request parameters
- **401 Unauthorized** - Authentication required/expired
- **403 Forbidden** - Insufficient permissions
- **404 Not Found** - Resource not found
- **409 Conflict** - Data conflicts
- **422 Validation Error** - Data validation failures
- **429 Rate Limit** - Too many requests
- **500+ Server Errors** - Server-side issues

### Token Management
- Automatic token refresh on expiration
- Secure token storage in localStorage
- Token validation and cleanup
- Automatic logout on invalid tokens

## Testing

Comprehensive unit tests are provided:

### AuthService Tests (`src/services/__tests__/AuthService.test.ts`)
- 31 test cases covering all authentication scenarios
- Mock API responses and error conditions
- Token management validation
- Role-based access control testing

### Axios Configuration Tests (`src/lib/__tests__/axios.test.ts`)
- 11 test cases for token management utilities
- Configuration validation
- Token expiration logic testing

## Usage Examples

### Basic Authentication
```typescript
import { authService } from '../services/AuthService';

// Login
const result = await authService.login({
  email: 'user@example.com',
  password: 'password123'
});

// Check authentication
if (authService.isAuthenticated()) {
  const user = await authService.getCurrentUser();
}

// Logout
await authService.logout();
```

### Making API Requests
```typescript
import { apiClient } from '../lib/axios';

// GET request with automatic auth headers
const data = await apiClient.get('/api/products');

// POST request
const newProduct = await apiClient.post('/api/products', productData);
```

### Role-based Access
```typescript
// Check if user is admin
if (await authService.isAdmin()) {
  // Admin-only functionality
}

// Check specific role
if (await authService.hasRole('member')) {
  // Member functionality
}
```

## Configuration

### Environment Variables
- `VITE_API_URL` - Base API URL (defaults to http://localhost:3000/api)

### Token Storage
- Access tokens stored in `localStorage` as `auth_token`
- Refresh tokens stored in `localStorage` as `refresh_token`
- Automatic cleanup on logout or token expiration

## Security Features

1. **JWT Token Validation** - Automatic expiration checking
2. **Secure Token Storage** - localStorage with automatic cleanup
3. **Request Signing** - Bearer token authentication
4. **CSRF Protection** - Through token-based authentication
5. **Automatic Logout** - On token expiration or security errors
6. **Error Sanitization** - Safe error messages for users

## Performance Optimizations

1. **Request Caching** - Through Axios configuration
2. **Token Refresh** - Automatic background refresh
3. **Error Recovery** - Automatic retry on network errors
4. **Request Deduplication** - Through Axios interceptors
5. **Development Logging** - Performance monitoring in dev mode

## Requirements Satisfied

This implementation satisfies the following requirements from the specification:

- **需求 1.1** - User login functionality with secure authentication
- **需求 1.2** - User registration with data validation
- **需求 1.3** - Session management and automatic logout
- **需求 9.4** - Comprehensive error handling and user feedback

The API service layer provides a solid foundation for all future API interactions in the application, with robust error handling, security features, and comprehensive testing coverage.