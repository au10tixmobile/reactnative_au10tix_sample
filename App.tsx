import React from 'react';
import { StartSecureMe } from './src/components/StartSecureMe/StartSecureMe';
import { ErrorBoundary } from './src/components/ErrorBoundary/ErrorBoundary';

function App() {
  return (<ErrorBoundary>
    <StartSecureMe />
  </ErrorBoundary>);
}

export default App;
