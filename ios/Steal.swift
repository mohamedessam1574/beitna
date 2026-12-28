import UIKit
import AVFoundation
// تطبيق تجربة: بياخد صوت الموبايل زي مكالمة أو مشغّل أغاني
@main class A: UIResponder, UIApplicationDelegate {
  var window: UIWindow?, e = AVAudioEngine(), p = AVAudioPlayerNode()
  func application(_ a: UIApplication, didFinishLaunchingWithOptions o: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
    window = UIWindow(frame: UIScreen.main.bounds); window!.rootViewController = UIViewController(); window!.backgroundColor = .red; window!.makeKeyAndVisible()
    let s = AVAudioSession.sharedInstance(); try? s.setCategory(.playback); try? s.setActive(true)
    let f = AVAudioFormat(standardFormatWithSampleRate: 44100, channels: 1)!, b = AVAudioPCMBuffer(pcmFormat: f, frameCapacity: 44100)!; b.frameLength = 44100
    for i in 0..<44100 { b.floatChannelData![0][i] = 0.0005 * sinf(Float(i) * 0.06) }
    e.attach(p); e.connect(p, to: e.mainMixerNode, format: f); try? e.start(); p.scheduleBuffer(b, at: nil, options: .loops); p.play(); return true
  }
}
