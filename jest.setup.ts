import { Alert } from 'react-native';

jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);

jest.mock('./src/services/permissionService', () => ({
  PermissionService: {
    requestCamera: jest.fn().mockResolvedValue(true),
    requestPhotoLibrary: jest.fn().mockResolvedValue(true),
  },
}));

jest.mock('secureme-sdk');
