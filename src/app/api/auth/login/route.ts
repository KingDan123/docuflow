import { NextRequest, NextResponse } from 'next/server';
import { loginSchema } from '@/lib/validators';
import { authenticateUser } from '@/lib/services/user.service';
import { generateAccessToken, generateRefreshToken, setRefreshTokenCookie } from '@/lib/auth';
import { successResponse, errorResponse } from '@/lib/utils';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    
    // Validate input
    const validatedData = loginSchema.parse(body);

    // Authenticate user
    const user = await authenticateUser(validatedData.email, validatedData.password);

    // Generate tokens
    const accessToken = await generateAccessToken({
      sub: user.id,
      email: user.email,
      role: user.role,
      roleLevel: user.roleLevel,
    });

    const refreshToken = await generateRefreshToken({
      sub: user.id,
      email: user.email,
      role: user.role,
      roleLevel: user.roleLevel,
    });

    // Set refresh token cookie
    await setRefreshTokenCookie(refreshToken);

    return NextResponse.json(
      successResponse({
        user,
        accessToken,
      }, 'Login successful')
    );
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return NextResponse.json(
        errorResponse(400, 'Validation failed', error.errors),
        { status: 400 }
      );
    }

    return NextResponse.json(
      errorResponse(401, error.message || 'Authentication failed'),
      { status: 401 }
    );
  }
}
