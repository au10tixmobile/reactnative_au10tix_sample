import { NativeModules, Platform } from 'react-native';
import type { SMFlow, SMConfig, StartFlowResult } from './types';

export * from './types';

const LINKING_ERROR =
  `The package 'secureme-sdk' doesn't seem to be linked. Make sure: \n\n` +
  Platform.select({ ios: "- You have run 'pod install'\n", default: '' }) +
  '- You rebuilt the app after installing the package\n' +
  '- You are not using Expo Go\n';

const SecuremeSdkModule = NativeModules.SecuremeSdk
  ? NativeModules.SecuremeSdk
  : new Proxy(
      {},
      {
        get() {
          throw new Error(LINKING_ERROR);
        },
      }
    );

type NativeSecuremeSdkType = {
  requestCameraPermission(): Promise<boolean>;
  start(
    workFlowResponse: string,
    flow: SMFlow,
    config: SMConfig
  ): Promise<boolean>;
};

const NativeSecuremeSdk = SecuremeSdkModule as NativeSecuremeSdkType;

function extractSessionId(workFlowResponse: string): string | undefined {
  try {
    const parsed = JSON.parse(workFlowResponse);
    return parsed.sessionId || parsed.response?.sessionId;
  } catch {
    return undefined;
  }
}

function validateWorkFlowResponse(workFlowResponse: string): void {
  try {
    JSON.parse(workFlowResponse);
  } catch {
    throw new Error('Invalid workFlowResponse: must be valid JSON');
  }
}

function validateFlow(flow: SMFlow): void {
  if (Object.keys(flow).length === 0) {
    throw new Error(
      'Flow is empty: must specify at least one platform configuration'
    );
  }
}

/**
 * SecureMe SDK for React Native
 * Provides identity verification functionality for iOS and Android
 */
export const SecuremeSdk = {
  /**
   * Requests camera permission from the native layer (iOS).
   * On Android prefer PermissionsAndroid in the app code.
   *
   * @returns Promise<boolean> - true if permission granted, false otherwise
   *
   * @example
   * const hasPermission = await SecuremeSdk.requestCameraPermission();
   */
  async requestCameraPermission(): Promise<boolean> {
    return NativeSecuremeSdk.requestCameraPermission();
  },

  /**
   * Starts the SecureMe verification flow.
   *
   * @param workFlowResponse - JSON string containing session data
   * @param flow - Flow configuration for Android and/or iOS
   * @param config - Additional SDK configuration options
   * @returns Promise<StartFlowResult> - result object with success/sessionId and optional error
   * @throws {Error} If workFlowResponse is invalid JSON or flow is invalid
   *
   * @example
   * const result = await SecuremeSdk.start(WORKFLOW_DATA, smFlow, smConfig);
   */
  async start(
    workFlowResponse: string,
    flow: SMFlow,
    config: SMConfig
  ): Promise<StartFlowResult> {
    validateWorkFlowResponse(workFlowResponse);
    validateFlow(flow);

    try {
      const result = await NativeSecuremeSdk.start(
        workFlowResponse,
        flow,
        config
      );
      const sessionId = extractSessionId(workFlowResponse);

      return {
        success: result,
        sessionId,
      };
    } catch (error: any) {
      const sessionId = extractSessionId(workFlowResponse);

      return {
        success: false,
        sessionId,
        error: error?.message || 'Unknown error',
      };
    }
  },
};
