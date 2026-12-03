# Au10tix React Native SDK Monorepo

This repository contains the Au10tix Secure.me React Native SDK and the sample app, managed with npm workspaces.

## Structure

```
reactnative_implementation_example/
├── packages/
│   └── secureme-sdk/   # @au10tixorg/secureme-sdk
└── sample/             # Implementation example app
```

## Getting started

Install all dependencies and wire local packages:

```bash
npm install
```

## Running the sample app

```bash
cd sample

# iOS
npx react-native run-ios

# Android
npx react-native run-android
```

## Publishing

The SDK is published independently to npm. From the package directory:

```bash
cd packages/secureme-sdk
npm publish
```
