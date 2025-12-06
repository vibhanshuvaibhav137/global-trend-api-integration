# Global Trend API Assignment

This is a Node.js API Integration Assignment. It serves as a middleware API that fetches data from an external provider (JSONPlaceholder), caches it for performance, and provides filtered access to Users and Posts.

## Features

- **Data Proxying**: Fetches data from `https://jsonplaceholder.typicode.com`.
- **Caching**: Implements in-memory caching (5-minute duration) to reduce external API calls.
- **Data Merging**: Aggregates user details with their specific posts in a single endpoint.
- **Search & Filtering**: Allows filtering users by name and posts by user ID.
- **Error Handling**: Graceful handling of upstream API failures and timeouts.

## Prerequisites

- Node.js (v14 or higher recommended)
- npm

## Installation & Setup

1. **Clone the repository** (if applicable) or download the source files.

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Environment Configuration**:
   The application uses `dotenv`. You can create a `.env` file in the root directory (optional, defaults are provided in code).
   ```env
   PORT=3000
   ```

4. **Start the Server**:
   ```bash
   npm run dev
   ```
   The server will start on `http://localhost:3000`.

---

## API Documentation

### 1. List All Users
Retrieves a list of all users from the external source.

- **URL**: `/api/users`
- **Method**: `GET`
- **Response**:
    ```json
    {
      "count": 10,
      "data": [
        {
          "id": 1,
          "name": "Leanne Graham",
          "username": "Bret",
          "email": "Sincere@april.biz",
          "address": { ... },
          "phone": "1-770-736-8031 x56442",
          "website": "hildegard.org",
          "company": { ... }
        },
        ...
      ]
    }
    ```

### 2. Filter Users by Name
Search for users by a partial name match.

- **URL**: `/api/users`
- **Method**: `GET`
- **Query Parameters**:
    - `name` (string): The partial name to search for (e.g., `Ervin`).
- **Example**: `/api/users?name=Ervin`
- **Response**:
    ```json
    {
      "count": 1,
      "data": [
        {
          "id": 2,
          "name": "Ervin Howell",
          "username": "Antonette",
          "email": "Shanna@melissa.tv",
          ...
        }
      ]
    }
    ```

### 3. Get Single User (Detailed)
Retrieves detailed information for a specific user, including their associated posts.

- **URL**: `/api/users/:id`
- **Method**: `GET`
- **URL Parameters**:
    - `id` (integer): The unique ID of the user.
- **Example**: `/api/users/1`
- **Response**:
    ```json
    {
      "id": 1,
      "name": "Leanne Graham",
      "username": "Bret",
      "email": "Sincere@april.biz",
      ...
      "posts": [
        {
          "userId": 1,
          "id": 1,
          "title": "sunt aut facere repellat...",
          "body": "quia et suscipit..."
        },
        {
          "userId": 1,
          "id": 2,
          "title": "qui est esse",
          "body": "est rerum tempore vitae..."
        }
      ]
    }
    ```
- **Error (404)**:
    ```json
    {
      "error": true,
      "message": "User not found"
    }
    ```

### 4. List All Posts
Retrieves a list of all posts.

- **URL**: `/api/posts`
- **Method**: `GET`
- **Response**:
    ```json
    {
      "count": 100,
      "data": [
        {
          "userId": 1,
          "id": 1,
          "title": "sunt aut facere repellat...",
          "body": "quia et suscipit..."
        },
        ...
      ]
    }
    ```

### 5. Filter Posts by User ID
Get posts specific to a user.

- **URL**: `/api/posts`
- **Method**: `GET`
- **Query Parameters**:
    - `userId` (integer): The ID of the user to filter posts by.
- **Example**: `/api/posts?userId=1`
- **Response**:
    ```json
    {
      "count": 10,
      "data": [
        {
          "userId": 1,
          "id": 1,
          "title": "...",
          "body": "..."
        },
        ...
      ]
    }
    ```

### 6. Force Cache Refresh
Manually clears the internal cache and forces the API to fetch fresh data from the external source on the next request (or immediately if triggered internally).

- **URL**: `/api/refresh`
- **Method**: `POST`
- **Response**:
    ```json
    {
      "message": "Data refreshed successfully"
    }
    ```
- **Error (500)**:
    ```json
    {
      "error": "Failed to refresh data"
    }
    ```

## Error Codes

- **503 Service Unavailable**: Occurs if the server cannot fetch data from the upstream API (e.g., timeout or network error).
  ```json
  {
    "error": true,
    "message": "Service Unavailable: Unable to fetch upstream data.",
    "details": "..."
  }
  ```
- **500 Internal Server Error**: General server application error.