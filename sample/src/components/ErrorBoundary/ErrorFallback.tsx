import React from 'react';
import { Container, Title, Message, ActionButton, ActionText } from './ErrorFallback.styled';

interface Props {
  onReset?: () => void;
}

export const ErrorFallback: React.FC<Props> = ({ onReset }) => {
  return (
    <Container>
      <Title>Something went wrong</Title>
      <Message>
        Error occurred while loading the component. Please try again later.
      </Message>
      {onReset && (
        <ActionButton onPress={onReset} activeOpacity={0.8}>
          <ActionText>Try Again</ActionText>
        </ActionButton>
      )}
    </Container>
  );
};
