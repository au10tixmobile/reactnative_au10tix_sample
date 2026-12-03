#import <React/RCTBridgeModule.h>

@interface RCT_EXTERN_MODULE(SecuremeSdk, NSObject)

RCT_EXTERN_METHOD(requestCameraPermission:(RCTPromiseResolveBlock)resolve
                  withRejecter:(RCTPromiseRejectBlock)reject)

RCT_EXTERN_METHOD(start:(NSString *)workFlowResponse
                  flowMap:(NSDictionary *)flowMap
                  configMap:(NSDictionary *)configMap
                  resolve:(RCTPromiseResolveBlock)resolve
                  reject:(RCTPromiseRejectBlock)reject)

@end
