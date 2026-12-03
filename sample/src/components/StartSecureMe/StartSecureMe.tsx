import React from 'react';
import { ActivityIndicator, PressableStateCallbackType } from 'react-native';
import { useInitSecureMe } from '../../hooks/useInitSecureMe';
import {
  Container,
  LogoHeader,
  LogoText,
  Content,
  Title,
  LoadingContainer,
  LoadingText,
  InfoContainer,
  StatusRow,
  ButtonContainer,
  Button,
  ButtonText,
  PoweredContainer,
  LogoImage,
} from './StartSecureMe.styled';

const PoweredByImage = require('../../../assets/LogoAU10TIX.jpg');

interface StartSecureMeProps {}

export const StartSecureMe: React.FC<StartSecureMeProps> = () => {
  const { isLoading, cameraStatus, handleStartKit } = useInitSecureMe();

  return (
    <Container>
      <LogoHeader>
        <LogoText>Au10tix</LogoText>
      </LogoHeader>
      <Content>
        {isLoading ? (
          <LoadingContainer>
            <ActivityIndicator size="large" color="#0000ff" />
            <LoadingText>Checking permissions & initializing...</LoadingText>
          </LoadingContainer>
        ) : (
          <InfoContainer>
            <Title>SecureMe Integration</Title>
            <StatusRow>
              Camera: {cameraStatus ? '✅ Allowed' : '❌ Denied'}
            </StatusRow>

            <ButtonContainer>
              <Button
                onPress={handleStartKit}
                disabled={!cameraStatus}
                style={({ pressed }: PressableStateCallbackType) => ({
                  opacity: pressed ? 0.8 : !cameraStatus ? 0.5 : 1,
                })}
              >
                <ButtonText>Start SecureMe</ButtonText>
              </Button>
            </ButtonContainer>
          </InfoContainer>
        )}
      </Content>
      <PoweredContainer>
        <LogoImage source={PoweredByImage} resizeMode="contain" />
      </PoweredContainer>
    </Container>
  );
};
