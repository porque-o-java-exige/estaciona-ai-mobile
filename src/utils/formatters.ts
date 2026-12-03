export function onlyDigits(value: string): string {
  return value.replace(/\D/g, '');
}

/**
 * Extrai os 11 dígitos nacionais (DDD + 9 dígitos) de qualquer telefone brasileiro,
 * removendo o DDI 55 apenas quando houver mais de 11 dígitos ou prefixo explícito +55.
 */
export function extractNationalPhoneDigits(value: string): string {
  const digits = onlyDigits(value);
  if (!digits) return '';

  const hasExplicitCountryCode =
    value.trim().startsWith('+55') ||
    (digits.startsWith('55') && digits.length > 11);

  const national = hasExplicitCountryCode ? digits.slice(2) : digits;
  return national.slice(0, 11);
}

/**
 * Formata telefone celular brasileiro no padrão: +55 (11) 99999-9999
 */
export function formatPhoneBR(value: string): string {
  const trimmed = value.trim();

  // Permite apagar completamente o campo sem travar em "+55 "
  if (trimmed === '+55' || trimmed === '+5' || trimmed === '+') {
    return '';
  }

  const national = extractNationalPhoneDigits(value);
  if (!national) return '';

  if (national.length <= 2) {
    return `+55 (${national}`;
  }

  if (national.length <= 7) {
    return `+55 (${national.slice(0, 2)}) ${national.slice(2)}`;
  }

  return `+55 (${national.slice(0, 2)}) ${national.slice(2, 7)}-${national.slice(7, 11)}`;
}