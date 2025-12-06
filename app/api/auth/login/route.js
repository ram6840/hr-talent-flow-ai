import { NextResponse } from 'next/server';

// Demo credentials for development/testing
// TODO: Replace with actual database authentication
const DEMO_CREDENTIALS = {
  email: 'admin@hrtalentflow.com',
  password: 'admin123',
};

export async function POST(request) {
  try {
    const { email, password } = await request.json();

    // Validate input
    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    // Check credentials (demo - replace with actual authentication)
    if (email === DEMO_CREDENTIALS.email && password === DEMO_CREDENTIALS.password) {
      // TODO: Generate JWT token or session
      // TODO: Store session in database
      
      return NextResponse.json(
        {
          success: true,
          message: 'Login successful',
          user: {
            email: email,
            name: 'Admin User',
          },
          // token: 'your-jwt-token-here', // Add when implementing JWT
        },
        { status: 200 }
      );
    }

    // Invalid credentials
    return NextResponse.json(
      { error: 'Invalid email or password' },
      { status: 401 }
    );
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

