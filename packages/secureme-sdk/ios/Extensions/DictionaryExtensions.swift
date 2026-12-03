//
//  DictionaryExtensions.swift
//  SecuremeSdk
//
//  Created by Ihor Konfedrat on 28.12.2025.
//  Copyright © 2025 Facebook. All rights reserved.
//

extension NSDictionary {

  func getSafeBool(_ key: String, defaultVal: Bool = false) -> Bool {
    if let val = self[key] as? Bool {
      return val
    }
    if let val = self[key] as? NSNumber {
      return val.boolValue
    }
    return defaultVal
  }

  func getSafeInt(_ key: String, defaultVal: Int = 0) -> Int {
    if let val = self[key] as? Int {
      return val
    }

    if let valStr = self[key] as? String, let valInt = Int(valStr) {
      return valInt
    }
    return defaultVal
  }

  func getSafeString(_ key: String) -> String? {
    if let stringValue = self[key] as? String {
      return stringValue
    }

    if let numberValue = self[key] as? NSNumber {
      return numberValue.stringValue
    }

    return nil
  }

  func getSafeFloat(_ key: String, defaultVal: Float = 0.0) -> Float {
    if let val = self[key] as? Float {
      return val
    }
    if let val = self[key] as? NSNumber {
      return val.floatValue
    }
    return defaultVal
  }

  func getSafeDouble(_ key: String, defaultVal: Double = 0.0) -> Double {
    if let val = self[key] as? Double {
      return val
    }
    if let val = self[key] as? NSNumber {
      return val.doubleValue
    }
    return defaultVal
  }

  func getSafeTimeInterval(_ key: String) -> TimeInterval? {
    if let val = self[key] as? TimeInterval {
      return val
    }
    if let number = self[key] as? NSNumber {
      return number.doubleValue
    }
    if let str = self[key] as? String, let doubleVal = Double(str) {
      return TimeInterval(doubleVal)
    }
    return nil
  }

  func getSafeTimeInterval(_ key: String, defaultVal: TimeInterval = 0.0) -> TimeInterval {
    return getSafeTimeInterval(key) ?? defaultVal
  }

  func getSafeCGFloat(_ key: String, defaultVal: CGFloat = 0.0) -> CGFloat {
    if let val = self[key] as? CGFloat {
      return val
    }
    if let val = self[key] as? NSNumber {
      return CGFloat(val.doubleValue)
    }
    return defaultVal
  }
}
