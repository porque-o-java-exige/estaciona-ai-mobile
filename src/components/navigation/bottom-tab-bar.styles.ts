import styled from 'styled-components/native';

export const Wrapper = styled.View<{ $bottomInset: number }>`
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: #ffffff;
  border-top-width: 1px;
  border-top-color: #e2e8f0;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  padding-top: 10px;
  padding-bottom: ${({ $bottomInset }) => Math.max($bottomInset, 12)}px;
  padding-horizontal: 12px;
  elevation: 10;
  shadow-color: #000000;
  shadow-offset: 0px -2px;
  shadow-opacity: 0.06;
  shadow-radius: 8px;
`;

export const TabItemButton = styled.TouchableOpacity`
  flex: 1;
  align-items: center;
  justify-content: center;
`;

export const IconContainer = styled.View`
  position: relative;
  align-items: center;
  justify-content: center;
  margin-bottom: 4px;
`;

export const IconPill = styled.View<{ $active: boolean }>`
  width: 66px;
  height: 36px;
  border-radius: 18px;
  align-items: center;
  justify-content: center;
  background-color: ${({ $active }) => ($active ? '#BFDBFE' : 'transparent')};
  overflow: hidden;
`;

export const TabIcon = styled.Image<{ $active: boolean }>`
  width: 22px;
  height: 22px;
  tint-color: ${({ $active, theme }) =>
    $active ? theme.colors.blue[1000] : '#60A5FA'};
`;

export const NotificationDot = styled.View<{ $color: string }>`
  position: absolute;
  top: -2px;
  right: 6px;
  width: 12px;
  height: 12px;
  border-radius: 6px;
  background-color: ${({ $color }) => $color};
  border-width: 1.8px;
  border-color: ${({ theme }) => theme.colors.blue[1000]};
`;

export const TabLabel = styled.Text<{ $active: boolean }>`
  font-family: ${({ theme, $active }) =>
    $active ? theme.fonts.bold : theme.fonts.regular};
  font-size: 12px;
  color: ${({ $active, theme }) =>
    $active ? theme.colors.blue[1000] : '#60A5FA'};
  include-font-padding: false;
`;