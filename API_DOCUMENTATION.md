# EduKid API Documentation

Base URL: `http://localhost:3000/api`

All protected endpoints require the header:
```
Authorization: Bearer <accessToken>
```

---

## Table of Contents

- [Authentication](#authentication)
- [Users](#users)
- [Kids](#kids)
- [Games](#games)
- [Quizzes](#quizzes)
- [Materials](#materials)
- [Subscriptions](#subscriptions)
- [Admin](#admin)
- [Error Responses](#error-responses)

---

## Authentication

### POST `/auth/register`

Register a new user account.

**Request Body**
```json
{
  "fname": "Jane",
  "lname": "Doe",
  "email": "jane@example.com",
  "password": "Secret123",
  "contact_number": "0771234567",
  "address": "123 Main St",
  "gender": "Female",
  "role": "user",
  "adminToken": "optional-admin-invite-token"
}
```

| Field | Type | Required | Notes |
|---|---|---|---|
| fname | string | ✅ | |
| lname | string | ✅ | |
| email | string | ✅ | Normalized to lowercase |
| password | string | ✅ | Min 8 chars, upper, lower, number |
| contact_number | string | ❌ | |
| address | string | ❌ | |
| gender | string | ❌ | |
| role | string | ❌ | Defaults to `"user"` |
| adminToken | string | ❌ | Required when `role` is `"pending"` |

**Response `201`**
```json
{
  "message": "Registered successfully. Please check your email for the verification code.",
  "user": {
    "user_id": "uuid",
    "email": "jane@example.com",
    "is_verified": false,
    "role": "user"
  }
}
```

**Errors**

| Status | Message |
|---|---|
| 400 | First/Last name required |
| 400 | Invalid email |
| 400 | Weak password (min 8, upper, lower, number) |
| 409 | Email already registered |

---

### POST `/auth/verify-otp`

Verify email address with the OTP sent after registration.

**Request Body**
```json
{
  "email": "jane@example.com",
  "otp": "123456"
}
```

**Response `200`**
```json
{
  "message": "Email verified successfully",
  "accessToken": "eyJ...",
  "user": {
    "user_id": "uuid",
    "email": "jane@example.com",
    "is_verified": true,
    "role": "user"
  }
}
```

**Errors**

| Status | Message |
|---|---|
| 400 | Invalid OTP format |
| 400 | OTP already used |
| 400 | OTP expired |
| 400 | Invalid OTP |
| 400 | Email already verified |

---

### POST `/auth/resend-otp`

Resend the email verification OTP.

**Request Body**
```json
{ "email": "jane@example.com" }
```

**Response `200`**
```json
{ "message": "New verification code sent to your email successfully" }
```

---

### POST `/auth/login`

Authenticate and receive a JWT access token.

**Request Body**
```json
{
  "email": "jane@example.com",
  "password": "Secret123"
}
```

**Response `200`**
```json
{
  "message": "Login successful",
  "accessToken": "eyJ...",
  "user": {
    "user_id": "uuid",
    "email": "jane@example.com",
    "account_status": "Free",
    "role": "user"
  }
}
```

**Errors**

| Status | Message |
|---|---|
| 401 | Invalid email or password |
| 403 | Email not verified |

---

### POST `/auth/forgot-password`

Request a password reset OTP.

**Request Body**
```json
{ "email": "jane@example.com" }
```

**Response `200`**
```json
{ "message": "Password reset code sent to your email successfully" }
```

> Note: Returns the same message even if the email does not exist (security by design).

---

### POST `/auth/verify-reset-otp`

Verify the password reset OTP before setting a new password.

**Request Body**
```json
{
  "email": "jane@example.com",
  "otp": "654321"
}
```

**Response `200`**
```json
{
  "message": "Code verified successfully. You can now reset your password.",
  "email": "jane@example.com"
}
```

---

### POST `/auth/reset-password`

Set a new password after OTP verification.

**Request Body**
```json
{
  "email": "jane@example.com",
  "newPassword": "NewSecret123"
}
```

**Response `200`**
```json
{ "message": "Password reset successfully. You can now login with your new password." }
```

---

## Users

> All endpoints require authentication.

### GET `/users/me`

Get the authenticated user's profile.

**Response `200`**
```json
{
  "user": {
    "user_id": "uuid",
    "fname": "Jane",
    "lname": "Doe",
    "email": "jane@example.com",
    "gender": "Female",
    "contact_number": "0771234567",
    "address": "123 Main St",
    "default_language": "en",
    "account_status": "Free",
    "is_verified": true,
    "role": "user",
    "join_date": "2024-01-15"
  }
}
```

---

### PUT `/users/me`

Update the authenticated user's profile.

**Request Body** (all fields optional)
```json
{
  "fname": "Jane",
  "lname": "Smith",
  "gender": "Female",
  "contact_number": "0779876543",
  "address": "456 New St",
  "default_language": "si",
  "email": "newemail@example.com",
  "current_password": "OldSecret123",
  "new_password": "NewSecret456"
}
```

> To change password, both `current_password` and `new_password` must be provided.

**Response `200`**
```json
{
  "message": "Profile updated successfully",
  "user": { "...updated user fields..." },
  "email_changed": false
}
```

---

### POST `/users/me/report-error`

Submit an error/bug report.

**Request Body**
```json
{
  "subject": "App crashes on quiz page",
  "message": "Detailed description of the issue...",
  "app_version": "1.2.0",
  "device_info": "Android 13, Samsung Galaxy S21"
}
```

**Response `201`**
```json
{
  "message": "Error report submitted successfully",
  "report": {
    "error_report_id": "ERR-1700000000000-ABC123",
    "subject": "App crashes on quiz page",
    "status": "Pending",
    "submitted_at": "2024-01-15T10:30:00.000Z"
  }
}
```

---

## Kids

> All endpoints require authentication. Users can only access their own kids.

### GET `/kids`

Get all kid profiles for the authenticated user.

**Response `200`**
```json
{
  "kids": [
    {
      "kid_id": "KID-1700000000000-abc123",
      "user_id": "uuid",
      "fname": "Tom",
      "lname": "Doe",
      "grade": "3",
      "age": 8,
      "medium": "English",
      "premium_status": "Free",
      "created_date": "2024-01-15"
    }
  ]
}
```

---

### POST `/kids`

Create a new kid profile.

**Request Body**
```json
{
  "firstName": "Tom",
  "lastName": "Doe",
  "grade": "3",
  "age": 8,
  "gender": "Male",
  "medium": "English"
}
```

| Field | Type | Required | Notes |
|---|---|---|---|
| firstName | string | ✅ | |
| lastName | string | ✅ | |
| grade | string | ✅ | |
| age | number | ✅ | Must be 1–18 |
| gender | string | ❌ | |
| medium | string | ❌ | Defaults to `"English"` |

**Response `201`**
```json
{
  "message": "Kid profile created successfully",
  "kid": { "...kid fields..." }
}
```

---

### PUT `/kids/:id`

Update a kid profile.

**Request Body** (all fields optional)
```json
{
  "firstName": "Thomas",
  "lastName": "Doe",
  "grade": "4",
  "age": 9,
  "medium": "Sinhala"
}
```

**Response `200`**
```json
{
  "message": "Kid profile updated successfully",
  "kid": { "...updated kid fields..." }
}
```

---

### DELETE `/kids/:id`

Delete a kid profile.

**Response `200`**
```json
{ "message": "Kid profile deleted successfully" }
```

---

## Games

> All endpoints require authentication.

### GET `/games`

Get all games. Supports optional query filters.

**Query Parameters**

| Param | Type | Example |
|---|---|---|
| grade | string | `grade=3` |
| subject | string | `subject=math` |
| difficulty | string | `difficulty=easy` |
| language | string | `language=en` |

**Response `200`**
```json
{
  "message": "Games retrieved successfully",
  "games": [ { "...game fields..." } ]
}
```

---

### GET `/games/:id`

Get a single game by ID.

**Response `200`**
```json
{
  "message": "Game retrieved successfully",
  "game": { "...game fields..." }
}
```

---

### POST `/games/:id/start`

Start a game session for a kid.

**Request Body**
```json
{ "kid_id": "KID-..." }
```

**Response `200`**
```json
{
  "message": "Game session started",
  "session": { "...session fields..." }
}
```

---

### POST `/games/:id/play`

Submit a game play result.

**Request Body**
```json
{
  "kid_id": "KID-...",
  "score": 85,
  "start_time": "2024-01-15T10:00:00.000Z",
  "end_time": "2024-01-15T10:15:00.000Z"
}
```

**Response `200`**
```json
{
  "message": "Game result recorded",
  "result": { "...result fields..." }
}
```

---

### POST `/games`

Add a new game (admin).

**Request Body**
```json
{
  "title": "Math Adventure",
  "description": "Fun math game for grade 3",
  "grade": "3",
  "subject": "math",
  "difficulty": "easy",
  "language": "en",
  "access_level": "free",
  "file_url": "https://storage.url/game.zip"
}
```

---

### PUT `/games/:id`

Update a game (admin).

---

### DELETE `/games/:id`

Delete a game (admin).

**Response `200`**
```json
{ "message": "Game deleted successfully" }
```

---

### POST `/games/upload-file`

Upload a game package file (ZIP/HTML). Multipart form data.

**Form Fields**

| Field | Type | Notes |
|---|---|---|
| file | File | Max 100 MB. ZIP or HTML |

**Response `200`**
```json
{
  "message": "File uploaded successfully",
  "url": "https://storage.url/path/to/game.zip"
}
```

---

## Quizzes

> All endpoints require authentication.

### GET `/quizzes`

Get all quizzes. Supports optional query filters (`grade`, `subject`, `language`, `access_type`).

**Response `200`**
```json
{
  "quizzes": [ { "...quiz fields..." } ]
}
```

---

### GET `/quizzes/:id`

Get a quiz with all its questions and answer options.

**Response `200`**
```json
{
  "quiz": {
    "quiz_id": "uuid",
    "title": "Grade 3 Math Quiz",
    "grade": "3",
    "subject": "math",
    "access_type": "Free",
    "questions": [
      {
        "question_id": "uuid",
        "text": "What is 2 + 2?",
        "answers": [
          { "option_id": "uuid", "text": "3", "isCorrect": false },
          { "option_id": "uuid", "text": "4", "isCorrect": true }
        ]
      }
    ]
  }
}
```

---

### POST `/quizzes/:id/start`

Start a quiz session.

**Request Body**
```json
{ "kid_id": "KID-..." }
```

---

### POST `/quizzes/:id/submit`

Submit quiz answers and get results.

**Request Body**
```json
{
  "kid_id": "KID-...",
  "answers": [
    { "question_id": "uuid", "selected_option_id": "uuid" }
  ],
  "start_time": "2024-01-15T10:00:00.000Z",
  "end_time": "2024-01-15T10:10:00.000Z"
}
```

---

### POST `/quizzes`

Create a new quiz (admin).

---

### PUT `/quizzes/:id`

Update a quiz (admin).

---

### DELETE `/quizzes/:id`

Delete a quiz (admin).

---

## Materials

> All endpoints require authentication.

### GET `/materials`

Get all learning materials. Supports filters: `grade`, `subject`, `language`, `access_type`.

---

### GET `/materials/:id`

Get a single material by ID.

---

### POST `/materials/:id/access`

Record that a kid accessed a material.

**Request Body**
```json
{ "kid_id": "KID-..." }
```

---

### POST `/materials`

Upload a new learning material (admin).

---

### PUT `/materials/:id`

Update a material (admin).

---

### DELETE `/materials/:id`

Delete a material (admin).

---

### POST `/materials/upload-file`

Upload a material file. Multipart form data. Max 50 MB.

---

## Subscriptions

> All endpoints require authentication unless noted.

### POST `/subscriptions/payhere/notify` *(Public)*

PayHere payment gateway webhook. Called by PayHere servers — do not call directly.

---

### GET `/subscriptions`

Get all subscriptions for the authenticated user.

**Response `200`**
```json
{
  "subscriptions": [
    {
      "subscription_id": "uuid",
      "billing_period": "monthly",
      "total_amount": 999.00,
      "payment_status": "Paid",
      "is_active": true,
      "subscribed_date": "2024-01-01",
      "renewal_date": "2024-02-01"
    }
  ]
}
```

---

### GET `/subscriptions/active`

Get the user's current active subscription.

---

### GET `/subscriptions/stats` *(Admin)*

Get subscription statistics across all users.

**Response `200`**
```json
{
  "total": 150,
  "active": 120,
  "pending": 5,
  "failed": 3,
  "cancelled": 18,
  "refunded": 4,
  "monthly": 90,
  "yearly": 30,
  "total_revenue": 125000.00,
  "total_income": 118000.00,
  "total_refunded": 4000.00
}
```

---

### POST `/subscriptions`

Create a new subscription.

**Request Body**
```json
{
  "billing_period": "monthly",
  "kid_ids": ["KID-...", "KID-..."]
}
```

---

### POST `/subscriptions/payhere/initiate`

Initiate a PayHere payment for a subscription.

---

### POST `/subscriptions/bypass-payment`

Confirm payment without gateway (test/development mode only).

---

### PATCH `/subscriptions/:subscription_id`

Update a subscription.

---

### PUT `/subscriptions/:subscription_id/kids`

Update the kids linked to a subscription (1–5 kids).

**Request Body**
```json
{ "kid_ids": ["KID-...", "KID-..."] }
```

---

### DELETE `/subscriptions/:subscription_id`

Cancel a subscription.

---

### POST `/subscriptions/:subscription_id/cancel`

Cancel a subscription with a reason.

**Request Body**
```json
{
  "reason": "Too expensive",
  "kid_ids": ["KID-..."]
}
```

---

## Admin

> All endpoints require authentication. Most require `admin` role.

### POST `/admin/verify-token` *(Public)*

Verify an admin invite token before signup.

**Request Body**
```json
{ "token": "admin-invite-token" }
```

---

### POST `/admin/generate-token`

Generate a new admin invite token.

**Response `200`**
```json
{
  "message": "Token generated",
  "token": "raw-token-string",
  "expires_at": "2024-02-15T00:00:00.000Z"
}
```

---

### GET `/admin/requests`

Get all pending admin role requests.

---

### PATCH `/admin/requests/:requestId`

Approve or reject an admin request.

**Request Body**
```json
{ "is_approved": true }
```

---

### GET `/admin/invites`

Get all admin invite tokens.

---

### PATCH `/admin/invites/:inviteId/deactivate`

Deactivate an admin invite token.

---

### GET `/admin/users`

Get all registered users.

**Response `200`**
```json
{
  "users": [
    {
      "user_id": "uuid",
      "fname": "Jane",
      "lname": "Doe",
      "email": "jane@example.com",
      "role": "user",
      "is_verified": true,
      "account_status": "Free"
    }
  ]
}
```

---

### POST `/admin/users`

Create a new user directly (admin).

---

### GET `/admin/error-reports`

Get all submitted error reports.

---

### PATCH `/admin/error-reports/:reportId`

Update the status of an error report.

**Request Body**
```json
{ "status": "Resolved" }
```

---

## Error Responses

All error responses follow this format:

```json
{ "error": "Human-readable error message" }
```

### Common HTTP Status Codes

| Code | Meaning |
|---|---|
| 200 | OK |
| 201 | Created |
| 400 | Bad Request — invalid input |
| 401 | Unauthorized — missing or expired token |
| 403 | Forbidden — insufficient permissions |
| 404 | Not Found |
| 409 | Conflict — e.g. email already registered |
| 410 | Gone — deprecated endpoint |
| 500 | Internal Server Error |
