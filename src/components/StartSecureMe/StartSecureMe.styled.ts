import { Platform } from 'react-native';
import styled from 'styled-components/native';

export const Container = styled.SafeAreaView`
  flex: 1;
`;

export const LogoHeader = styled.View`
  align-items: center;
  padding-horizontal: 20px;
  padding-top: ${Platform.select({ android: '25px', default: '0px' })};
`;

export const LogoText = styled.Text`
  font-size: 24px;
  font-weight: bold;
  letter-spacing: 3px;
  color: #fff;
  background-color: #acb5bd;
  padding-vertical: 5px;
  padding-horizontal: 15px;
  border-radius: 20px;
`;

export const Content = styled.View`
  flex: 1;
  justify-content: center;
  align-items: center;
  padding: 20px;
`;

export const Title = styled.Text`
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 30px;
  color: #333;
`;

export const LoadingContainer = styled.View`
  align-items: center;
`;

export const LoadingText = styled.Text`
  margin-top: 10px;
  color: #666;
`;

export const InfoContainer = styled.View`
  width: 100%;
  align-items: center;
`;

export const StatusRow = styled.Text`
  font-size: 16px;
  margin-bottom: 10px;
  color: #444;
`;

export const ButtonContainer = styled.View`
  margin-top: 20px;
  margin-bottom: 10px;
`;

export const Button = styled.Pressable<{ disabled?: boolean }>`
  padding-horizontal: 30px;
  padding-vertical: 15px;
  border-radius: 30px;
  background-color: ${({ disabled }: { disabled?: boolean }) => (disabled ? '#999' : '#007AFF')};
  justify-content: center;
  align-items: center;
  opacity: ${({ disabled }: { disabled?: boolean }) => (disabled ? 0.5 : 1)};
`;

export const ButtonText = styled.Text`
  color: #fff;
  font-size: 16px;
  font-weight: 600;
`;

export const PoweredContainer = styled.View`
  align-items: center;
  margin-top: 0px;
  margin-bottom: 20px;
`;

export const LogoImage = styled.Image`
  width: 230px;
  height: 22px;
`;
