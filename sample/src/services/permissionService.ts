import { Platform, PermissionsAndroid, NativeModules } from 'react-native';

const resolveSecureMeSdk = (): any | null => {
  const nativeModule = (NativeModules as any)?.SecuremeSdk;
  if (nativeModule?.requestCameraPermission) return nativeModule;
  try {
    const req = require('secureme-sdk');
    const sdk = (req as any)?.SecuremeSdk ?? (req as any)?.default;
    if (sdk?.requestCameraPermission) return sdk;
  } catch {
    // ignore
  }
  return null;
};

const requestPermissionIOS = async (
  permission: string,
  fallbackName: string
): Promise<boolean> => {
  try {
    const { request, RESULTS } = require('react-native-permissions');
    const status = await request(permission);
    return status === RESULTS.GRANTED || status === RESULTS.LIMITED;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error(`iOS ${fallbackName} permission error`, message, error);
    return false;
  }
};

export class PermissionService {
  static async requestCamera(): Promise<boolean> {
    if (Platform.OS === 'android') {
      return this.requestCameraAndroid();
    }

    return this.requestCameraIOS();
  }

  private static async requestCameraAndroid(): Promise<boolean> {
    try {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.CAMERA,
        {
          title: 'Camera Permission',
          message: 'App needs access to your camera to verify identity.',
          buttonNeutral: 'Ask Me Later',
          buttonNegative: 'Cancel',
          buttonPositive: 'OK',
        },
      );

      return granted === PermissionsAndroid.RESULTS.GRANTED;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unknown error';

      console.error('Android camera permission error', message, error);
      return false;
    }
  }

  private static async requestCameraIOS(): Promise<boolean> {
    try {
      const sdk = resolveSecureMeSdk();

      if (sdk && typeof sdk.requestCameraPermission === 'function') {
        return await sdk.requestCameraPermission();
      }

      const { PERMISSIONS } = require('react-native-permissions');
      return await requestPermissionIOS(PERMISSIONS.IOS.CAMERA, 'camera');
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unknown error';

      console.error('iOS camera permission error', message, error);
      return false;
    }
  }

  /**
   * Android only: the native SDK verifies RECORD_AUDIO at session init (when the session
   * records audio) but never requests it, so the host app must. On iOS the SDK prompts itself.
   */
  static async requestMicrophone(): Promise<boolean> {
    if (Platform.OS !== 'android') {
      return true;
    }

    try {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
        {
          title: 'Microphone Permission',
          message: 'App needs access to your microphone to record the verification session.',
          buttonNeutral: 'Ask Me Later',
          buttonNegative: 'Cancel',
          buttonPositive: 'OK',
        },
      );

      return granted === PermissionsAndroid.RESULTS.GRANTED;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      console.error('Android microphone permission error', message, error);
      return false;
    }
  }

  static async requestPhotoLibrary(): Promise<boolean> {
    if (Platform.OS === 'android') {
      return this.requestPhotoLibraryAndroid();
    }
    return this.requestPhotoLibraryIOS();
  }

  private static async requestPhotoLibraryAndroid(): Promise<boolean> {
    try {
      const apiLevel = Platform.OS === 'android' ? (Platform as any).Version : 0;
      const permission =
        apiLevel >= 33
          ? PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES
          : PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE;

      const granted = await PermissionsAndroid.request(permission, {
        title: 'Photo Library Permission',
        message: 'App needs access to your photos to select documents for verification.',
        buttonNeutral: 'Ask Me Later',
        buttonNegative: 'Cancel',
        buttonPositive: 'OK',
      });

      return granted === PermissionsAndroid.RESULTS.GRANTED;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      console.error('Android photo library permission error', message, error);
      return false;
    }
  }

  private static async requestPhotoLibraryIOS(): Promise<boolean> {
    try {
      const sdk = resolveSecureMeSdk();
      if (sdk?.requestPhotoLibraryPermission && typeof sdk.requestPhotoLibraryPermission === 'function') {
        return await sdk.requestPhotoLibraryPermission();
      }
      const { PERMISSIONS } = require('react-native-permissions');
      return await requestPermissionIOS(PERMISSIONS.IOS.PHOTO_LIBRARY, 'photo library');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      console.error('iOS photo library permission error', message, error);
      return false;
    }
  }
}
