//
//  SecuremeService.swift
//  SecuremeSdk
//
//  Created by Ihor Konfedrat on 12.12.2025.
//  Copyright © 2025 Facebook. All rights reserved.
//

import UIKit
import AVFoundation

import Au10tixCore
import Au10tixBaseUI
import Au10tixSecureMeKit
import Au10tixSmartDocumentCaptureKit
import Au10tixPassiveFaceLivenessKit
import Au10tixProofOfAddressUI
import Au10tixSmartDocumentCaptureUI
import Au10tixPassiveFaceLivenessUI
import Au10tixNFCPassportUI
import Au10tixNFCPassportKit
import Au10tixVoiceConsentUI
import Au10tixLocalDataInferenceKit

class SecuremeService: SecureMeKitDelegate {

  var secureMeKit: SecureMeKit? = nil
  var securemeVC: UIViewController? = nil
  var flowDictionary: NSDictionary? = nil
  var configDictionary: NSDictionary? = nil

  func secureMeKit(_ kit: Au10tixSecureMeKit.SecureMeKit, hasUpdate update: Au10tixSecureMeKit.SecureMeKitUpdate) {
    logger.debug("SecureMeKit Updated")
  }

  func secureMeKit(_ kit: Au10tixSecureMeKit.SecureMeKit, didCompleteWith result: Au10tixSecureMeKit.SecureMeKitResult) {
    logger.debug("SecureMeKit Complete")

    pendingCompletion?(.success(true))
    pendingCompletion = nil
    securemeVC?.dismiss(animated: true, completion: nil)
  }

  func secureMeKit(_ kit: Au10tixSecureMeKit.SecureMeKit, didFailWith error: Au10tixSecureMeKit.SecureMeKitError) {
    logger.debug("SecureMeKit Error: \(error)")

    let sdkError = SDKError.secureMeFailure(error.localizedDescription)
    pendingCompletion?(.failure(sdkError))
    pendingCompletion = nil
    securemeVC?.dismiss(animated: true, completion: nil)
  }

  func secureMeKit(_ kit: Au10tixSecureMeKit.SecureMeKit, didClose viewController: UIViewController) {
    logger.debug("SecureMeKit Close")
    securemeVC?.dismiss(animated: true, completion: nil)
  }

  typealias SessionCompletion = (Result<Bool, SDKError>) -> Void

  private var pendingCompletion: SessionCompletion?

  static let shared = SecuremeService()

  private init() {
    logger.debug("SecureService initialized")
  }

  private var sdkBundle: Bundle {
    return Bundle(for: SecuremeService.self)
  }

  private func createViewController(completion: @escaping (Result<UIViewController, Error>) -> Void) {

    let sdkBundle = Bundle(for: SecuremeService.self)
    let animationImageAsset = DynamicUIImage(
      name: "frame",
      source: .bundle(sdkBundle),
      animativeUIImageInfo: DynamicAnimativeUIImageInfo(duration: 0.03)
    )

    Au10tix.shared.prepare { _ in
      let secureMeKit = SecureMeKit(animationImageAsset: animationImageAsset)
      let setClassificationTypeSelector = NSSelectorFromString("setClassificationTypeWithIsLocal:")
      if secureMeKit.responds(to: setClassificationTypeSelector) {
        secureMeKit.perform(setClassificationTypeSelector, with: NSNumber(booleanLiteral: false))
      }
      secureMeKit.prepare { [weak self] error in
        DispatchQueue.main.async { [weak self] in
          guard let self = self else { return }
          if let error = error {
            completion(
              .failure(
                SDKError
                  .secureMeFailure(error.localizedDescription)
              )
            )
          } else {

            let enableConsentPageSelector = NSSelectorFromString("setConsentPageWithEnabled:")
            if secureMeKit.responds(to: enableConsentPageSelector) {
              secureMeKit.perform(enableConsentPageSelector, with: NSNumber(booleanLiteral: true))
            }

            // Pass nil config to let SDK use OCS configuration when configDictionary or flowDictionary is empty
            let config: SecureMeConfig?
            if let flowDict = flowDictionary, flowDict.count > 0,
               let configDict = configDictionary, configDict.count > 0 {
              let flows = createFlow(flowDictionary: flowDict)
              let smConfig = createConfig(configDictionary: configDict)
              config = SecureMeConfig(flows: flows, smConfig: smConfig)
            } else {
              config = nil
            }

            if let vc = try? secureMeKit.createUI(config: config, delegate: self) {
              self.secureMeKit = secureMeKit
              self.securemeVC = vc
              completion(.success(vc))
            } else {
              completion(.failure(SDKError.secureMeFailure("SecureMeKit create UI returned nil")))
            }
          }
        }
      }
    }
  }

  func checkCameraStatus() -> AVAuthorizationStatus {
    return AVCaptureDevice.authorizationStatus(for: .video)
  }

  func requestCameraAccess(completion: @escaping (Bool) -> Void) {
    AVCaptureDevice.requestAccess(for: .video, completionHandler: completion)
  }

  func startSession(
    workFlowResponse: String,
    flowDictionary: NSDictionary,
    configDictionary: NSDictionary,
    completion: @escaping (Result<Bool, SDKError>) -> Void
  ) {

    guard let data = workFlowResponse.data(using: .utf8) else {
      completion(.failure(SDKError.secureMeFailure("Failed to convert string to UTF8 data")))
      return
    }

    self.flowDictionary = flowDictionary
    self.configDictionary = configDictionary

    do {
      let responseDecoded = try JSONDecoder().decode(Au10tixWorkflow.self, from: data)

      Au10tix.shared.updateWorkflowWrapper(responseDecoded)

      Au10tix.shared.prepare { result in
        switch result {
          case .success(let sessionID):
            logger.debug("Session initialized successfully: \(sessionID)")
            completion(.success(true))

          case .failure(let error):
            logger.error("Core preparation failed: \(error)")
            completion(.failure(SDKError.secureMeFailure("Core preparation failed: \(error)")))
        }
      }
    } catch {
      completion(.failure(SDKError.jsonParse("Failed to decode workflow: \(error.localizedDescription)")))
    }
  }

  func startSecureMeKit(completion: @escaping SessionCompletion) {

    DispatchQueue.main.async {

      guard Au10tix.shared.workflowWrapper?.accessToken?.jwt != nil else {
        completion(.failure(SDKError.secureMeFailure("Missing AccessToken.")))
        return
      }

      self.pendingCompletion = completion

      SecuremeService.shared.createViewController { result in

        switch result {
          case .success(let vc):
            guard let keyWindow = UIApplication.shared.windows.first(where: { $0.isKeyWindow }),
                  let rootVC = keyWindow.rootViewController
            else {
              completion(.failure(SDKError.secureMeFailure("Root Controller Not Found.")))
              return
            }

            var topController = rootVC
            while let presented = topController.presentedViewController {
              topController = presented
            }

            topController.present(vc, animated: true)

          case .failure(let error):
            if let sdkError = error as? SDKError {
              completion(.failure(SDKError.secureMeFailure(sdkError.localizedDescription)))
            } else {
              let nsError = error as NSError
              completion(.failure(SDKError.secureMeFailure(nsError.localizedDescription)))
            }
        }
      }
    }
  }

  private func createFlow(flowDictionary: NSDictionary) -> [SecureMeFlow] {
    var flows: [SecureMeFlow] = []

    func getParams(_ key: String) -> SecureMeFlowConfig? {
      guard let dict = flowDictionary[key] as? NSDictionary else {
        return nil
      }
      return SecureMeFlowConfig(dict: dict)
    }

    if let params = getParams("sdcFront") {
      flows.append(.sdcFront(params))
    }

    if let params = getParams("sdcBack") {
      flows.append(.sdcBack(params))
    }

    if let params = getParams("pfl") {
      flows.append(.pfl(params))
    }

    if let params = getParams("vc") {
      flows.append(.vc(params))
    }

    if let params = getParams("vs") {
      flows.append(.vs(params))
    }

    if let params = getParams("poa") {
      flows.append(.poa(params))
    }

    if let params = getParams("sdcOcr") {
      flows.append(.sdcOcr(params))
    }

    return flows
  }

  private func createConfig(configDictionary: NSDictionary?) -> SecureMeFeaturesConfig {
    guard let dict = configDictionary else {
      return SecureMeFeaturesConfig(dict: [:])
    }

    return SecureMeFeaturesConfig(dict: dict)
  }
}
