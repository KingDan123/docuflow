import { NextRequest, NextResponse } from 'next/server';
import { registerSchema } from '@/lib/validators';
import { createUser } from '@/lib/services/user.service';
import { generateAccessToken, generateRefreshToken, setRefreshTokenCookie } from '@/lib/auth';
import { successResponse, errorResponse } from '@/lib/utils';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    
    // Validate input
    const validatedData = registerSchema.parse(body);

    // Create user
    const user = await createUser(validatedData);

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
      }, 'Registration successful'),
      { status: 201 }
    );
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return NextResponse.json(
        errorResponse(400, 'Validation failed', error.errors),
        { status: 400 }
      );
    }

    return NextResponse.json(
      errorResponse(400, error.message || 'Registration failed'),
      { status: 400 }
    );
  }
}
