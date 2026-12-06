import { Platform } from 'react-native';
import styled from 'styled-components/native';

export const Container = styled.SafeAreaView`
  flex: 1;
  background-color: #ffffff;
`;

export const Header = styled.View`
  flex-direction: row;
  justify-content: center;
  align-items: center;
  padding-vertical: 16px;
  padding-top: ${Platform.select({ android: '30px', default: '16px' })};
`;

export const TopLogoImage = styled.Image`
  width: 168px;
  height: 25px;
`;

/* ── Intro middle ── */

export const ShieldSection = styled.View`
  flex: 1;
  align-items: center;
  justify-content: center;
`;

export const ShieldImage = styled.Image`
  width: 245px;
  height: 245px;
`;

export const TitleSection = styled.View`
  align-items: center;
  padding-horizontal: 40px;
  padding-vertical: 4px;
`;

export const BottomSpacer = styled.View`
  flex: 1;
`;

export const Title = styled.Text`
  font-size: 24px;
  font-weight: 700;
  color: #181244;
  margin-bottom: 10px;
  text-align: center;
`;

export const Subtitle = styled.Text`
  font-size: 16px;
  color: #181244;
  text-align: center;
`;

/* ── Auth middle ── */

export const Content = styled.View`
  flex: 1;
  align-items: center;
  justify-content: center;
  padding-horizontal: 24px;
`;

export const PasteLabel = styled.Text`
  font-size: 16px;
  color: #181244;
  text-align: center;
  margin-bottom: 20px;
  font-weight: 500;
`;

export const WorkflowInput = styled.TextInput`
  width: 100%;
  min-height: 80px;
  max-height: 320px;
  border-width: 1px;
  border-color: #d1d1d6;
  border-radius: 12px;
  padding: 14px;
  font-size: 14px;
  color: #1a1a2e;
  background-color: #f9f9fb;
  text-align-vertical: top;
  margin-bottom: 16px;
`;

export const PasteButton = styled.Pressable`
  background-color: #f2f2f7;
  border-radius: 10px;
  padding-vertical: 11px;
  padding-horizontal: 28px;
`;

export const PasteButtonText = styled.Text`
  font-size: 15px;
  font-weight: 600;
  color: #5189DD;
`;

/* ── Shared bottom ── */

export const BottomSection = styled.View`
  padding-horizontal: 24px;
  padding-bottom: 16px;
`;

export const StartButton = styled.Pressable<{ disabled?: boolean }>`
  background-color: ${({ disabled }: { disabled?: boolean }) =>
    disabled ? '#c7d3f8' : '#5189DD'};
  border-radius: 14px;
  padding-vertical: 17px;
  align-items: center;
  justify-content: center;
  margin-bottom: 20px;
`;

export const StartButtonText = styled.Text`
  color: #ffffff;
  font-size: 17px;
  font-weight: 600;
`;

export const PoweredContainer = styled.View`
  align-items: center;
  margin-bottom: 4px;
`;

export const PoweredImage = styled.Image`
  width: 170px;
  height: 22px;
`;
