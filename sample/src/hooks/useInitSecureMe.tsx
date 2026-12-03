import { useEffect, useState } from 'react';
import { Alert, Linking, NativeModules } from 'react-native';
import { secureMeConfig } from '../config/secureme.config';
import { PermissionService } from '../services/permissionService';

/**
 * Custom hook for initializing and managing the SecureMe SDK
 *
 * @returns {Object} Hook state and methods
 * @returns {boolean} isLoading - Whether SDK is initializing
 * @returns {boolean} cameraStatus - Camera permission status
 * @returns {Function} handleStartKit - Function to start verification flow
 *
 * @example
 * const { isLoading, cameraStatus, handleStartKit } = useInitSecureMe();
 */
export const useInitSecureMe = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [cameraStatus, setCameraStatus] = useState<boolean>(false);

  /**
   * Shows an alert with a title and message, also logs the error
   *
   * @param {string} title - Title of the alert
   * @param {string} message - Message to display in the alert
   */
  const showErrorAlert = (title: string, message: string) => {
    console.error(title, message);
    Alert.alert(title, message);
  };

  /**
   * Resolves the SecureMe SDK instance from imports or NativeModules
   *
   * @returns {object | null} SDK instance if available, otherwise null
   */
  const resolveSdk = (): any | null => {
    if ((NativeModules as any).SecuremeSdk?.start) return (NativeModules as any).SecuremeSdk;
    try {
      const req = require('secureme-sdk');
      if ((req as any)?.default?.start) return (req as any).default;
      if ((req as any)?.start) return req as any;
    } catch (error) {
      showErrorAlert('SDK Resolve Error', (error as Error)?.message || 'Unknown error');
    }
    return null;
  };

  useEffect(() => {
    const setupSDK = async () => {
      const timeout = setTimeout(() => {
        setIsLoading(false);
        Alert.alert('Timeout', 'Setup took too long. Please try again.');
      }, 30000); 

      try {
        const [hasCamera] = await Promise.all([
          PermissionService.requestCamera(),
          PermissionService.requestPhotoLibrary(),
        ]);
        clearTimeout(timeout);
        setCameraStatus(hasCamera);
      } catch (error: any) {
        clearTimeout(timeout);
        showErrorAlert('Setup Error', error?.message || 'Unknown error');
      } finally {
        clearTimeout(timeout);
        setIsLoading(false);
      }
    };

    setupSDK();
  }, []);


  /**
   * Starts the SecureMe verification flow
   *
   * @returns {Promise<void>} Resolves when SDK flow completes or fails
   */
  const handleStartKit = async (workflowData: string) => {
    if (!cameraStatus) {
      Alert.alert(
        'Camera Permission Required',
        'We need camera access to verify your identity.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Open Settings', onPress: () => Linking.openSettings() },
        ],
      );
      return;
    }

    if (!workflowData) {
      showErrorAlert('Workflow Required', 'Please paste your workflow response.');
      return;
    }

    const sdk = resolveSdk();
    if (!sdk || typeof sdk.start !== 'function') {
      showErrorAlert('SDK Error', 'SecureMe SDK is not available. Ensure it is installed and linked.');
      return;
    }

    // Ask for the mic right before the session (same as the Flutter sample). Not gated: the SDK
    // only needs it when the session records audio, and reports its own error if it's missing then.
    await PermissionService.requestMicrophone();

    // Fire-and-forget: sdk.start launches the native overlay and never resolves on dismiss.
    sdk.start(workflowData, {}, {}).catch((error: any) => {
      showErrorAlert('Verification failed', error?.message || 'Please try again or contact support.');
    });
    // Brief pause so the loading indicator is visible during the SDK launch transition.
    await new Promise(resolve => setTimeout(resolve, 800));
  };

  return { isLoading, cameraStatus, handleStartKit };
};