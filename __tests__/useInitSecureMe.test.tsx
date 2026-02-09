import { renderHook, act } from '@testing-library/react-hooks';
import { useInitSecureMe } from '../src/hooks/useInitSecureMe';
import { PermissionService } from '../src/services/permissionService';
import SecuremeSdk from 'secureme-sdk';
import { waitFor } from '@testing-library/react-native';

jest.mock('secureme-sdk', () => ({
  initialize: jest.fn(() => Promise.resolve(true)),
}));

jest.mock('../src/services/permissionService', () => ({
  PermissionService: {
    requestCamera: jest.fn(),
  },
}));

describe('useInitSecureMe', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('requests camera permission on mount and sets status to true', async () => {
    (PermissionService.requestCamera as jest.Mock).mockResolvedValue(true);

    const { result } = renderHook(() => useInitSecureMe());

    await waitFor(() => {
      expect(result.current.cameraStatus).toBe(true);
    });
  });

  it('sets cameraStatus=false when permission denied', async () => {
    (PermissionService.requestCamera as jest.Mock).mockResolvedValue(false);

    const { result } = renderHook(() => useInitSecureMe());

    await waitFor(() => {
      expect(result.current.cameraStatus).toBe(false);
    });
  });

  it('shows alert if permission request throws error', async () => {
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
    (PermissionService.requestCamera as jest.Mock).mockRejectedValue(new Error('permission error'));

    const { result } = renderHook(() => useInitSecureMe());

    await waitFor(() => {
      expect(consoleSpy).toHaveBeenCalledWith(
        'SecureMe setup error',
        'permission error',
        expect.any(Error)
      );
    });

    consoleSpy.mockRestore();
  });
});
