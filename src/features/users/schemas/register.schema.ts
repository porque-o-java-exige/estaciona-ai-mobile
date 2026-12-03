import { z } from 'zod';
import { extractNationalPhoneDigits } from '@/utils/formatters';

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, 'Informe seu nome completo.'),
  email: z
    .string()
    .trim()
    .min(1, 'Informe seu e-mail.')
    .email('Digite um e-mail válido.'),
  password: z
    .string()
    .min(8, 'Use pelo menos 8 caracteres.')
    .max(18, 'A senha deve ter no máximo 18 caracteres.'),
  phoneNumber: z
    .string()
    .min(1, 'Informe seu celular.')
    .refine((val) => {
      const national = extractNationalPhoneDigits(val);
      return national.length === 11;
    }, 'Digite o celular completo com DDD e 9 dígitos: +55 (11) 99999-9999.'),
});

export type RegisterFormData = z.infer<typeof registerSchema>;