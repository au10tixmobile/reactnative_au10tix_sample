import React, { useEffect, useState, Component, ErrorInfo, ReactNode } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  Button,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Linking,
  Platform,
  PermissionsAndroid,
} from 'react-native';

import { SecuremeSdk, SMFlow, SMConfig } from 'secureme-sdk';

// Error Boundary Component
interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an error: ', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <SafeAreaView style={styles.container}>
          <View style={styles.content}>
            <Text style={styles.errorTitle}>Something went wrong</Text>
            <Text style={styles.errorText}>
              {this.state.error?.message || 'An unexpected error occurred'}
            </Text>
            <Button
              title="Reload App"
              onPress={() => this.setState({ hasError: false, error: undefined })}
            />
          </View>
        </SafeAreaView>
      );
    }

    return this.props.children;
  }
}

const smFlow: SMFlow = {
  android: {
    sdcFront: { enabled: true, showIntro: true, enableFileUpload: true },
    sdcBack: { enabled: true, enableFileUpload: true, sendFeatureResult: true },
    pfl: { enabled: true, showIntro: true, sendFeatureResult: true },
  },
  ios: {
    sdcFront: {
      showIntro: true,
      enableFileUpload: true,
      sendFeatureResult: true,
      localClassification: false,
      suspiciousBehaviorConfig: {
        similarityThreshold: 0.009,
        stillDeviceThreshold: 0.01,
        rectangleDriftDelta: 0.01,
        minimumConfidence: 0.1,
        minimumAspectRatio: 0.3,
        checkInterval: 5,
      },
    },
    sdcBack: {
      showIntro: true,
      enableFileUpload: true,
      sendFeatureResult: true,
      localClassification: false,
      suspiciousBehaviorConfig: {
        similarityThreshold: 0.009,
        stillDeviceThreshold: 0.01,
        rectangleDriftDelta: 0.01,
        minimumConfidence: 0.1,
        minimumAspectRatio: 0.3,
        checkInterval: 5,
      },
    },
    pfl: {
      showIntro: true,
      enableFileUpload: true,
      sendFeatureResult: true,
      localClassification: false,
      suspiciousBehaviorConfig: {
        similarityThreshold: 0.009,
        stillDeviceThreshold: 0.01,
        rectangleDriftDelta: 0.01,
        minimumConfidence: 0.1,
        minimumAspectRatio: 0.3,
        checkInterval: 5,
      },
    },
  },
};

const smConfig: SMConfig = {
  android: {
    withPflDetectionDelay: false,
    pflDelaySecs: 0,
    sendResults: true,
  },
  ios: {
    pflDetectionDelayEnabled: false,
    pflDelay: 0.0,
    sendResults: true,
    voiceConsentText: null,
    voiceConsentSessionTime: 20,
    videoSessionText: null,
    videoSessionIdSessionDuration: 5,
    videoSessionVoiceSessionDuration: 5,
  },
};

const WORKFLOW_DATA = `
{
    "sessionId": "D0DA9002B8C14D3F5C2",
    "response": {
        "session": "...",
        "accessToken": "...",
        "assets": [...]
    },
    "statusCode": 200
}
`;

const App = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [cameraStatus, setCameraStatus] = useState<boolean>(false);

  const requestPermissions = async (): Promise<boolean> => {
    if (Platform.OS === 'android') {
      try {
        const cameraGranted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.CAMERA,
          {
            title: 'Camera Permission',
            message: 'App needs access to your camera to verify identity.',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          },
        );

        if (cameraGranted !== PermissionsAndroid.RESULTS.GRANTED) {
          console.warn('Android: Camera permission denied');
          return false;
        }

        return true;
      } catch (err) {
        console.error('Android: Permission request error: ', err);
        return false;
      }
    } else {
      try {
        // Request camera permission
        const cameraGranted = await SecuremeSdk.requestCameraPermission();

        if (!cameraGranted) {
          console.warn('iOS: Camera permission denied');
          return false;
        }

        return true;
      } catch (error) {
        console.error('iOS: Permission request error: ', error);
        return false;
      }
    }
  };

  useEffect(() => {
    let isMounted = true;

    const setupPermissions = async () => {
      try {
        console.log('🚀 Requesting permissions...');

        const hasPermission = await requestPermissions();
        console.log('📷 Permissions Status: ', hasPermission);

        if (isMounted) {
          setCameraStatus(hasPermission);
        }
      } catch (error: any) {
        console.error('❌ Permission request failed: ', error);
        if (isMounted) {
          Alert.alert('Permission Error', error.message || 'Unknown error');
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    setupPermissions();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleStartKit = async () => {
    if (!cameraStatus) {
      Alert.alert(
        'Permissions Required',
        'We need camera and photo library access to verify your identity.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Open Settings', onPress: () => Linking.openSettings() },
        ],
      );
      return;
    }

    try {
      // Validate JSON before parsing
      let workflowData;
      try {
        workflowData = JSON.parse(WORKFLOW_DATA);
      } catch (parseError) {
        console.error('❌ Invalid WORKFLOW_DATA JSON: ', parseError);
        Alert.alert('Configuration Error', 'Invalid workflow data format');
        return;
      }

      // Dynamically select platform-specific configuration
      const flow = Platform.select({
        ios: smFlow.ios,
        android: smFlow.android,
      });

      const config = Platform.select({
        ios: smConfig.ios,
        android: smConfig.android,
      });

      console.log('📱 Opening SecureMe Kit...');
      console.log('Flow Config: ', flow);
      console.log('SDK Config: ', config);

      const result = await SecuremeSdk.start(
        JSON.stringify(workflowData),
        flow,
        config
      );

      Alert.alert('Success', 'Verification was successful!');
      console.log('🏁 Flow finished with result: ', result);
    } catch (error: any) {
      console.error('❌ Failed to open Kit: ', error);
      Alert.alert('Error', error.message || 'An unexpected error occurred');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>SecureMe Integration</Text>

        {isLoading ? (
          <View>
            <ActivityIndicator size="large" color="#0000ff" />
            <Text style={styles.loadingText}>Checking permissions...</Text>
          </View>
        ) : (
          <View style={styles.infoContainer}>
            <Text style={styles.statusRow}>
              Permissions: {cameraStatus ? '✅ Granted' : '❌ Denied'}
            </Text>

            <View style={styles.buttonContainer}>
              <Button
                title="Start SecureMe"
                onPress={handleStartKit}
                disabled={!cameraStatus}
              />
            </View>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5' },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 30, color: '#333' },
  loadingText: { marginTop: 10, color: '#666' },
  infoContainer: { width: '100%', alignItems: 'center' },
  statusRow: { fontSize: 16, marginBottom: 10, color: '#444' },
  buttonContainer: { marginTop: 20, width: '100%', marginBottom: 10 },
  errorTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#D32F2F',
    marginBottom: 10,
  },
  errorText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
    textAlign: 'center',
  },
});

const AppWithErrorBoundary = () => (
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);

export default AppWithErrorBoundary;
