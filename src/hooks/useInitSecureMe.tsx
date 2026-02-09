import { useEffect, useState } from 'react';
import { Alert, Linking, NativeModules } from 'react-native';
import { getWorkflowData } from '../api/workflowDataMock';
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
  const handleStartKit = async () => {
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

    let workflowData: string;
    try {
      workflowData = getWorkflowData();
    } catch (error: any) {
      showErrorAlert('Configuration Error', 'WORKFLOW_DATA not configured. See README.');
      return;
    }

    const sdk = resolveSdk();
    if (!sdk || typeof sdk.start !== 'function') {
      showErrorAlert('SDK Error', 'SecureMe SDK is not available. Ensure it is installed and linked.');
      return;
    }

    try {
      // Pass empty flow and config to let SDK use OCS configuration from server
      await sdk.start(workflowData, {}, {});
    } catch (error: any) {
      showErrorAlert('Verification failed', error?.message || 'Please try again or contact support.');
    }
  };

  return { isLoading, cameraStatus, handleStartKit };
};