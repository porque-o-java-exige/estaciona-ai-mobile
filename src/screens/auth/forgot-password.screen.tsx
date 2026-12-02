import React, { useState } from 'react';
import { ActivityIndicator, Alert, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme } from 'styled-components/native';
import {
  forgotPasswordSchema,
  resetPasswordSchema,
} from '@/features/auth/schemas/forgot-password.schema';
import {
  getForgotPasswordErrorMessage,
  useForgotPassword,
  useResetPassword,
} from '@/features/auth/hooks/use-forgot-password';
import * as S from './forgot-password.styles';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const theme = useTheme();

  const [step, setStep] = useState<1 | 2>(1);
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const forgotPasswordMutation = useForgotPassword();
  const resetPasswordMutation = useResetPassword();

  const isLoading = forgotPasswordMutation.isPending || resetPasswordMutation.isPending;

  async function handleSendCode() {
    const parsed = forgotPasswordSchema.safeParse({ email });
    if (!parsed.success) {
      Alert.alert('Atenção', parsed.error.issues[0].message);
      return;
    }

    try {
      await forgotPasswordMutation.mutateAsync({
        email: parsed.data.email,
      });

      Alert.alert(
        'Código enviado!',
        'Se o e-mail estiver cadastrado, enviamos um código de 6 dígitos para sua caixa de entrada.'
      );
      setStep(2);
    } catch (error) {
      Alert.alert('Erro', getForgotPasswordErrorMessage(error));
    }
  }

  async function handleResetPassword() {
    const parsed = resetPasswordSchema.safeParse({
      code,
      newPassword,
      confirmPassword,
    });

    if (!parsed.success) {
      Alert.alert('Atenção', parsed.error.issues[0].message);
      return;
    }

    try {
      await resetPasswordMutation.mutateAsync({
        email,
        code: parsed.data.code,
        newPassword: parsed.data.newPassword,
      });

      Alert.alert(
        'Senha atualizada!',
        'Sua senha foi redefinida com sucesso. Faça login para continuar.',
        [{ text: 'Ir para o login', onPress: () => router.replace('/(auth)/login') }]
      );
    } catch (error) {
      Alert.alert('Não foi possível redefinir', getForgotPasswordErrorMessage(error));
    }
  }

  function handleBack() {
    if (step === 2) {
      setStep(1);
    } else {
      router.back();
    }
  }

  return (
    <S.Container behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <S.ScrollContent>
        <S.BackButton onPress={handleBack}>
          <Ionicons name="arrow-back" size={24} color={theme.colors.black[1100]} />
        </S.BackButton>

        <S.Title>{step === 1 ? 'Esqueceu a senha?' : 'Redefinir senha'}</S.Title>
        <S.Subtitle>
          {step === 1
            ? 'Informe o e-mail cadastrado na sua conta para enviarmos um código de verificação.'
            : `Digite o código de 6 dígitos enviado para ${email.trim().toLowerCase()} e escolha sua nova senha.`}
        </S.Subtitle>

        {step === 1 ? (
          <>
            <S.Label>E-mail</S.Label>
            <S.InputContainer>
              <Ionicons name="mail-outline" size={20} color={theme.colors.blue[1000]} />
              <S.Input
                placeholder="seu@email.com"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                value={email}
                onChangeText={setEmail}
              />
            </S.InputContainer>

            <S.SubmitButton onPress={handleSendCode} disabled={isLoading}>
              {isLoading ? (
                <ActivityIndicator color={theme.colors.pureWhite} />
              ) : (
                <S.SubmitButtonText>Enviar código</S.SubmitButtonText>
              )}
            </S.SubmitButton>
          </>
        ) : (
          <>
            <S.Label>Código de 6 dígitos</S.Label>
            <S.InputContainer>
              <Ionicons name="key-outline" size={20} color={theme.colors.blue[1000]} />
              <S.CodeInput
                placeholder="000000"
                keyboardType="number-pad"
                maxLength={6}
                value={code}
                onChangeText={(text) => setCode(text.replace(/[^0-9]/g, ''))}
              />
            </S.InputContainer>

            <S.Label>Nova senha</S.Label>
            <S.InputContainer>
              <Ionicons name="lock-closed-outline" size={20} color={theme.colors.blue[1000]} />
              <S.Input
                placeholder="Mínimo 9 caracteres"
                secureTextEntry={!showNewPassword}
                value={newPassword}
                onChangeText={setNewPassword}
              />
              <S.EyeButton onPress={() => setShowNewPassword(!showNewPassword)}>
                <Ionicons
                  name={showNewPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color={theme.colors.black[600]}
                />
              </S.EyeButton>
            </S.InputContainer>

            <S.Label>Confirmar nova senha</S.Label>
            <S.InputContainer>
              <Ionicons name="lock-closed-outline" size={20} color={theme.colors.blue[1000]} />
              <S.Input
                placeholder="Repita a nova senha"
                secureTextEntry={!showConfirmPassword}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
              />
              <S.EyeButton onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
                <Ionicons
                  name={showConfirmPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color={theme.colors.black[600]}
                />
              </S.EyeButton>
            </S.InputContainer>

            <S.SubmitButton onPress={handleResetPassword} disabled={isLoading}>
              {isLoading ? (
                <ActivityIndicator color={theme.colors.pureWhite} />
              ) : (
                <S.SubmitButtonText>Salvar nova senha</S.SubmitButtonText>
              )}
            </S.SubmitButton>

            <S.FooterLink onPress={handleSendCode} disabled={isLoading}>
              <S.FooterText>Não recebeu? Reenviar código</S.FooterText>
            </S.FooterLink>
          </>
        )}
      </S.ScrollContent>
    </S.Container>
  );
}