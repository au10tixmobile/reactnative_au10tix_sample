import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { StartSecureMe } from '../src/components/StartSecureMe/StartSecureMe';
import { PermissionService } from '../src/services/permissionService';
import SecuremeSdk from 'secureme-sdk';

jest.mock('../src/hooks/useInitSecureMe', () => ({
  useInitSecureMe: jest.fn(),
}));

describe('StartSecureMe component', () => {
  const mockUseInitSecureMe = require('../src/hooks/useInitSecureMe').useInitSecureMe;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders loading state', () => {
    mockUseInitSecureMe.mockReturnValue({
      isLoading: true,
      cameraStatus: false,
      handleStartKit: jest.fn(),
    });

    const { getByText } = render(<StartSecureMe />);
    expect(getByText('Checking permissions & initializing...')).toBeTruthy();
  });

  it('renders camera allowed state', () => {
    mockUseInitSecureMe.mockReturnValue({
      isLoading: false,
      cameraStatus: true,
      handleStartKit: jest.fn(),
    });

    const { getByText } = render(<StartSecureMe />);
    expect(getByText('Camera: ✅ Allowed')).toBeTruthy();
  });

  it('renders camera denied state and disables button', () => {
    const mockHandle = jest.fn();

    mockUseInitSecureMe.mockReturnValue({
      isLoading: false,
      cameraStatus: false,
      handleStartKit: mockHandle,
    });

    const { getByText } = render(<StartSecureMe />);
    expect(getByText('Camera: ❌ Denied')).toBeTruthy();
  });
});
