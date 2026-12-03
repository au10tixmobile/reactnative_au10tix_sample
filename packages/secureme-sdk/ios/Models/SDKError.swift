//
//  SDKError.swift
//  SecuremeSdk
//
//  Created by Ihor Konfedrat on 12.12.2025.
//  Copyright © 2025 Facebook. All rights reserved.
//

import Foundation

enum SDKError: LocalizedError {

  case jsonParse(String)
  case secureMeFailure(String)

  var code: String {
    switch self {
      case .jsonParse:        return "ERROR_JSON_PARSE"
      case .secureMeFailure:  return "SECURE_ME_FAILURE"
    }
  }

  var errorDescription: String? {
    switch self {
      case .secureMeFailure(let msg): return msg
      case .jsonParse(let msg): return msg
    }
  }

  var nsErrorCode: Int {
    switch self {
      case .jsonParse:        return 1001
      case .secureMeFailure:  return 1002
    }
  }
}
