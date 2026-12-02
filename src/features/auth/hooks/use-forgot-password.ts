import { useMutation } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { authService } from '../services/auth.service';
import { ForgotPasswordRequest, ResetPasswordRequest } from '../types/auth.types';

interface ApiErrorResponse {
  message?: string;
}

export function getForgotPasswordErrorMessage(error: unknown): string {
  if (isAxiosError(error)) {
    const status = error.response?.status;
    const apiMessage = (error.response?.data as ApiErrorResponse | undefined)?.message;

    if (status === 400 || status === 404) {
      return apiMessage || 'Código inválido ou expirado. Solicite um novo código.';
    }
    if (error.code === 'ECONNABORTED') {
      return 'Tempo limite excedido ao aguardar resposta do servidor.';
    }
    if (!error.response) {
      return 'Não foi possível conectar ao servidor. Verifique sua internet.';
    }
  }

  return 'Não foi possível processar sua solicitação agora. Tente novamente.';
}

export function useForgotPassword() {
  return useMutation<void, unknown, ForgotPasswordRequest>({
    mutationFn: async (payload) => {
      await authService.forgotPassword({
        email: payload.email.trim().toLowerCase(),
      });
    },
  });
}

export function useResetPassword() {
  return useMutation<void, unknown, ResetPasswordRequest>({
    mutationFn: async (payload) => {
      await authService.resetPassword({
        email: payload.email.trim().toLowerCase(),
        code: payload.code.trim(),
        newPassword: payload.newPassword,
      });
    },
  });
}