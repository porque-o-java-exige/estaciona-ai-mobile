import styled from 'styled-components/native';

export const Container = styled.KeyboardAvoidingView`
  flex: 1;
  background-color: ${({ theme }) => theme.colors.white[1100]};
`;

export const ScrollContent = styled.ScrollView.attrs({
  contentContainerStyle: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 56,
    paddingBottom: 32,
  },
  keyboardShouldPersistTaps: 'handled',
})``;

export const BackButton = styled.TouchableOpacity`
  width: 40px;
  height: 40px;
  justify-content: center;
  margin-bottom: 16px;
`;

export const Title = styled.Text`
  font-family: ${({ theme }) => theme.fonts.bold};
  font-size: 28px;
  color: ${({ theme }) => theme.colors.black[1100]};
  margin-bottom: 8px;
`;

export const Subtitle = styled.Text`
  font-family: ${({ theme }) => theme.fonts.regular};
  font-size: 15px;
  color: ${({ theme }) => theme.colors.black[600]};
  line-height: 22px;
  margin-bottom: 28px;
`;

export const Label = styled.Text`
  font-family: ${({ theme }) => theme.fonts.semiBold};
  font-size: 14px;
  color: ${({ theme }) => theme.colors.black[1000]};
  margin-bottom: 8px;
`;

export const InputContainer = styled.View`
  flex-direction: row;
  align-items: center;
  background-color: ${({ theme }) => theme.colors.pureWhite};
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.black[200]};
  border-radius: ${({ theme }) => theme.radii.md}px;
  padding-horizontal: 14px;
  height: 52px;
  margin-bottom: 18px;
`;

export const Input = styled.TextInput.attrs(({ theme }) => ({
  placeholderTextColor: theme.colors.black[400],
}))`
  flex: 1;
  font-family: ${({ theme }) => theme.fonts.regular};
  font-size: 15px;
  color: ${({ theme }) => theme.colors.black[1100]};
  margin-left: 10px;
`;

export const CodeInput = styled(Input)`
  font-family: ${({ theme }) => theme.fonts.bold};
  font-size: 18px;
  letter-spacing: 6px;
`;

export const EyeButton = styled.TouchableOpacity`
  padding: 4px;
`;

export const SubmitButton = styled.TouchableOpacity<{ disabled?: boolean }>`
  background-color: ${({ theme }) => theme.colors.blue[1000]};
  height: 52px;
  border-radius: ${({ theme }) => theme.radii.md}px;
  justify-content: center;
  align-items: center;
  margin-top: 12px;
  opacity: ${({ disabled }) => (disabled ? 0.7 : 1)};
`;

export const SubmitButtonText = styled.Text`
  font-family: ${({ theme }) => theme.fonts.semiBold};
  color: ${({ theme }) => theme.colors.pureWhite};
  font-size: 16px;
`;

export const FooterLink = styled.TouchableOpacity`
  margin-top: 24px;
  align-items: center;
`;

export const FooterText = styled.Text`
  font-family: ${({ theme }) => theme.fonts.medium};
  color: ${({ theme }) => theme.colors.blue[1000]};
  font-size: 14px;
`;