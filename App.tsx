import React from 'react';

import { HomeScreen } from './src/screens/HomeScreen/HomeScreen';
import { ErrorBoundary } from './src/components/ErrorBoundary/ErrorBoundary';

function App() {
  return (
    <ErrorBoundary>
      <HomeScreen />
    </ErrorBoundary>
  );
}

export default App;
