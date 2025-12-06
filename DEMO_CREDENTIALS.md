# Demo Credentials

For development and testing purposes, the following demo credentials are available:

## Login Credentials

**Email:** `admin@hrtalentflow.com`  
**Password:** `admin123`

## Usage

1. Navigate to `/login`
2. Enter the email and password above
3. Click "Sign in"

## Important Notes

⚠️ **These are demo credentials for development only!**

- These credentials are hardcoded in `app/api/auth/login/route.js`
- **DO NOT** use these in production
- Replace with actual database authentication before deploying
- Implement proper password hashing (bcrypt, argon2, etc.)
- Add JWT token generation and session management
- Implement proper user registration and password reset flows

## Next Steps

1. Set up a database (PostgreSQL, MongoDB, etc.)
2. Create user registration endpoint
3. Implement password hashing
4. Add JWT token generation
5. Create session management
6. Remove demo credentials

