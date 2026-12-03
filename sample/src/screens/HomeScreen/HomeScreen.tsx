import React, { useState } from 'react';
import Clipboard from '@react-native-clipboard/clipboard';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, View } from 'react-native';

import { useInitSecureMe } from '../../hooks/useInitSecureMe';

import {
  Title,
  Header,
  Content,
  Subtitle,
  Container,
  PasteLabel,
  PasteButton,
  StartButton,
  ShieldImage,
  TopLogoImage,
  TitleSection,
  BottomSpacer,
  PoweredImage,
  ShieldSection,
  WorkflowInput,
  BottomSection,
  PasteButtonText,
  StartButtonText,
  PoweredContainer,
} from './HomeScreen.styled';

const TopLogo = require('../../../assets/top_logo.png') as number;
const ShieldIcon = require('../../../assets/shield.png') as number;
const PoweredByLogo = require('../../../assets/LogoAU10TIX.jpg') as number;

export const HomeScreen: React.FC = () => {
  const [isAuth, setIsAuth] = useState(false);
  const [workflowText, setWorkflowText] = useState('');
  const [isStarting, setIsStarting] = useState(false);
  const { handleStartKit } = useInitSecureMe();

  const handlePaste = async () => {
    try {
      const text = await Clipboard.getString();
      if (text) {
        setWorkflowText(text);
      } else {
        Alert.alert('Clipboard empty', 'No text found in clipboard.');
      }
    } catch {
      Alert.alert('Paste unavailable', 'Could not read clipboard. Please type or paste manually.');
    }
  };

  const handleStart = async () => {
    const trimmed = workflowText.trim();
    if (!trimmed) {
      Alert.alert('Workflow required', 'Please paste your workflow response before starting.');
      return;
    }
    setIsStarting(true);
    try {
      await handleStartKit(trimmed);
    } finally {
      setIsStarting(false);
    }
  };

  const isStartDisabled = isAuth ? (!workflowText.trim() || isStarting) : false;

  return (
    <Container>
      <Header>
        <TopLogoImage source={TopLogo} resizeMode="contain" />
      </Header>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <View style={{ flex: 1 }}>
          {isAuth ? (
            <Content>
              <PasteLabel>Please paste your workflow response</PasteLabel>
              <WorkflowInput
                value={workflowText}
                onChangeText={setWorkflowText}
                multiline
                scrollEnabled
                placeholder="Paste workflow response here..."
                placeholderTextColor="#aeaeb2"
                autoCorrect={false}
                autoCapitalize="none"
                returnKeyType="done"
                blurOnSubmit
              />
              <PasteButton onPress={handlePaste}>
                <PasteButtonText>Paste</PasteButtonText>
              </PasteButton>
            </Content>
          ) : (
            <>
              <ShieldSection>
                <ShieldImage source={ShieldIcon} resizeMode="contain" />
              </ShieldSection>
              <TitleSection>
                <Title>React Native SDK</Title>
                <Subtitle>Sample app</Subtitle>
              </TitleSection>
              <BottomSpacer />
            </>
          )}

          <BottomSection>
            <StartButton
              onPress={isAuth ? handleStart : () => setIsAuth(true)}
              disabled={isStartDisabled}
            >
              {isStarting
                ? <ActivityIndicator color="#ffffff" />
                : <StartButtonText>{isAuth ? 'Initialize SDK' : 'Start'}</StartButtonText>
              }
            </StartButton>
            <PoweredContainer>
              <PoweredImage source={PoweredByLogo} resizeMode="contain" />
            </PoweredContainer>
          </BottomSection>
        </View>
      </KeyboardAvoidingView>
    </Container>
  );
};
