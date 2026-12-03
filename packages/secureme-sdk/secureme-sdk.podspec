require "json"

package = JSON.parse(File.read(File.join(__dir__, "package.json")))

Pod::Spec.new do |s|
  s.name         = "secureme-sdk"
  s.version      = package["version"]
  s.summary      = package["description"]
  s.homepage     = package["homepage"]
  s.license      = package["license"]
  s.authors      = package["author"]

  s.platforms    = { :ios => "10.0" }
  s.source       = { :git => "https://example.com/repo.git", :tag => "#{s.version}" }

  s.source_files = "ios/**/*.{h,m,mm,swift}"

  s.dependency "React-Core"
  # Au10tix
  s.dependency 'Au10tixSecureMeKit', "4.8.0"
  s.dependency 'Au10tixPassiveFaceLivenessUI', "4.8.0"
  s.dependency 'Au10tixProofOfAddressUI', "4.8.0"
  s.dependency 'Au10tixSmartDocumentCaptureUI', "4.8.0"
  s.dependency 'Au10tixVoiceConsentUI', "4.8.0"
  s.dependency 'Au10tixNFCPassportUI', "4.8.0"
  s.dependency 'Au10tixLocalDataInferenceKit', "4.8.0"
end
