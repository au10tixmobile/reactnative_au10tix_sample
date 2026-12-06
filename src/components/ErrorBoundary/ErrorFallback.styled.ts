import styled from 'styled-components/native';

export const Container = styled.View`
  flex: 1;
  justify-content: center;
  align-items: center;
  padding: 20px;
  background-color: #ffffff;
`;

export const Title = styled.Text`
  font-size: 22px;
  font-weight: bold;
  margin-bottom: 12px;
  color: #000;
`;

export const Message = styled.Text`
  font-size: 16px;
  margin-bottom: 20px;
  text-align: center;
  color: #333;
`;

export const ActionButton = styled.TouchableOpacity`
  padding-vertical: 10px;
  padding-horizontal: 18px;
  background-color: #4c2c86;
  border-radius: 8px;
`;

export const ActionText = styled.Text`
  color: #ffffff;
  font-size: 16px;
  font-weight: 600;
`;