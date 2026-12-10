import { apiRequest } from '@/lib/httpClient';
import {
  otpChallengeResponseSchema,
  verifyOtpResponseSchema,
  type DemoUser,
  type OtpChallengeResponse,
  type UserRole,
  type VerifyOtpResponse,
} from '@/types/auth';

export async function requestLoginOtp(phone: string): Promise<OtpChallengeResponse> {
  return apiRequest({
    path: '/auth/login',
    method: 'POST',
    body: { phone },
    schema: otpChallengeResponseSchema,
  });
}

export async function requestRegisterOtp(payload: {
  displayName: string;
  farmOrOrgName?: string;
  phone: string;
  commune: string;
  roles: UserRole[];
}): Promise<OtpChallengeResponse> {
  return apiRequest({
    path: '/auth/register',
    method: 'POST',
    body: payload,
    schema: otpChallengeResponseSchema,
  });
}

export async function verifyDemoOtp(payload: {
  code: string;
  pendingUser: DemoUser;
}): Promise<VerifyOtpResponse> {
  return apiRequest({
    path: '/auth/verify-otp',
    method: 'POST',
    body: payload,
    schema: verifyOtpResponseSchema,
  });
}
