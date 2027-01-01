import UIKit
import WebKit
import AVFoundation

// تطبيق بيتنا: شاشة واحدة بتفتح اللعبة الأصلية من عنوانها، وملفات اللعبة جوه التطبيق بتتنقل للحفظ أول مرة
let HOME = URL(string: "https://mohamedessam1574.github.io/beitna/")!
let SEED = URL(string: "https://mohamedessam1574.github.io/beitna/__app/seed.html")!
let NAVY = UIColor(red: 0x1d / 255, green: 0x2b / 255, blue: 0x3a / 255, alpha: 1)

@main @objc(AppDelegate) class AppDelegate: UIResponder, UIApplicationDelegate {
  func application(_ a: UIApplication, configurationForConnecting s: UISceneSession, options: UIScene.ConnectionOptions) -> UISceneConfiguration {
    let c = UISceneConfiguration(name: "Main", sessionRole: s.role); c.delegateClass = SceneDelegate.self; return c
  }
}

@objc(SceneDelegate) class SceneDelegate: UIResponder, UIWindowSceneDelegate {
  var window: UIWindow?
  func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options: UIScene.ConnectionOptions) {
    guard let ws = scene as? UIWindowScene else { return }
    let w = UIWindow(windowScene: ws); w.rootViewController = GameVC(); w.backgroundColor = NAVY; w.makeKeyAndVisible(); window = w
  }
  var game: GameVC? { window?.rootViewController as? GameVC }
  func sceneDidBecomeActive(_ s: UIScene) { UIApplication.shared.isIdleTimerDisabled = true; game?.back() }
  func sceneWillResignActive(_ s: UIScene) { UIApplication.shared.isIdleTimerDisabled = false }
  func sceneDidEnterBackground(_ s: UIScene) { game?.away = Date() }
}

class GameVC: UIViewController, WKUIDelegate, WKNavigationDelegate, WKScriptMessageHandlerWithReply {
  var web: WKWebView!, offline: UIView?, away: Date?, seeding = false, crashes: [Date] = []
  let dir = Bundle.main.bundleURL.appendingPathComponent("seed", isDirectory: true)

  override var prefersStatusBarHidden: Bool { true }
  override var prefersHomeIndicatorAutoHidden: Bool { false }
  override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { .bottom }   // عشان الجويستيك تحت ميقفلش اللعبة بالغلط
  override var supportedInterfaceOrientations: UIInterfaceOrientationMask { .allButUpsideDown }   // نسخة 1.1: بيلف مع الموبايل
  #if DEBUG_TEST
  override func viewDidAppear(_ a: Bool) {
    super.viewDidAppear(a)
    let n = UserDefaults.standard.integer(forKey: "land"); guard n > 0, #available(iOS 16.0, *) else { return }
    for (i, m) in [UIInterfaceOrientationMask.landscapeRight, .portrait, .landscapeLeft].enumerated() where i < n {
      DispatchQueue.main.asyncAfter(deadline: .now() + 45 + Double(i) * 12) { self.view.window?.windowScene?.requestGeometryUpdate(.iOS(interfaceOrientations: m)) { e in self.log("rot \(e)") } }
    }
  }
  #endif

  override func viewDidLoad() {
    super.viewDidLoad()
    view.backgroundColor = NAVY
    let c = WKWebViewConfiguration()
    #if DEBUG_TEST
    let bound = UserDefaults.standard.string(forKey: "url") == nil
    #else
    let bound = true
    #endif
    c.limitsNavigationsToAppBoundDomains = bound   // من غيرها الآيفون مش بيشغّل حفظ الملفات (service worker) جوه التطبيقات
    c.allowsInlineMediaPlayback = true
    c.mediaTypesRequiringUserActionForPlayback = []
    let v = ProcessInfo.processInfo.operatingSystemVersion
    c.applicationNameForUserAgent = "Version/\(v.majorVersion).\(v.minorVersion) Mobile/15E148 Safari/604.1 BeitnaApp/1"
    c.userContentController.addScriptMessageHandler(self, contentWorld: .page, name: "beitna")
    web = WKWebView(frame: view.bounds, configuration: c)
    web.autoresizingMask = [.flexibleWidth, .flexibleHeight]
    web.isOpaque = false; web.backgroundColor = NAVY; web.scrollView.backgroundColor = NAVY
    web.scrollView.contentInsetAdjustmentBehavior = .never
    web.scrollView.bounces = false; web.scrollView.isScrollEnabled = false
    web.allowsLinkPreview = false
    web.uiDelegate = self; web.navigationDelegate = self
    #if DEBUG_TEST
    if #available(iOS 16.4, *) { web.isInspectable = true }
    #endif
    view.addSubview(web)
    // بعد ما الكيبورد يقفل الآيفون ساعات بيسيب الصفحة مرفوعة
    NotificationCenter.default.addObserver(forName: UIResponder.keyboardDidHideNotification, object: nil, queue: .main) { [weak self] _ in self?.web.scrollView.setContentOffset(.zero, animated: true) }
    open()
  }

  func log(_ s: String) {
    NSLog("BEITNA %@", s)
    #if DEBUG_TEST
    let f = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0].appendingPathComponent("log.txt")
    let old = (try? String(contentsOf: f, encoding: .utf8)) ?? ""; try? (old + s + "\n").write(to: f, atomically: true, encoding: .utf8)
    #endif
  }
  func open() {
    #if DEBUG_TEST
    if let u = UserDefaults.standard.string(forKey: "url") { web.load(URLRequest(url: URL(string: u)!)); return }
    #endif
    let d = UserDefaults.standard, tries = d.integer(forKey: "seedTries")
    if !d.bool(forKey: "seeded"), tries < 2, let html = try? String(contentsOf: dir.appendingPathComponent("seed.html"), encoding: .utf8) {
      d.set(tries + 1, forKey: "seedTries"); seeding = true
      var u = SEED
      #if DEBUG_TEST
      if let q = d.string(forKey: "q") { u = URL(string: SEED.absoluteString + "#" + q)! }
      #endif
      web.loadSimulatedRequest(URLRequest(url: u), responseHTML: html)
      DispatchQueue.main.asyncAfter(deadline: .now() + 60) { [weak self] in if self?.seeding == true { self?.seeding = false; self?.home() } }
    } else { home() }
  }
  func home() {
    #if DEBUG_TEST
    if let q = UserDefaults.standard.string(forKey: "q") { web.load(URLRequest(url: URL(string: HOME.absoluteString + q)!)); return }
    #endif
    web.load(URLRequest(url: HOME))
  }
  // رجع بعد غياب طويل: بنفتح الصفحة من جديد عشان ينزل آخر تحديث
  func back() {
    if let a = away, Date().timeIntervalSince(a) > 30 * 60, !seeding { offline?.removeFromSuperview(); offline = nil; home() }
    away = nil
  }

  // ملفات اللعبة اللي جوه التطبيق (للصفحة بتاعتنا بس)
  func userContentController(_ u: WKUserContentController, didReceive m: WKScriptMessage, replyHandler r: @escaping (Any?, String?) -> Void) {
    guard m.frameInfo.isMainFrame, m.frameInfo.securityOrigin.host == HOME.host, let s = m.body as? String else { return r(nil, "no") }
    if s.hasPrefix("get:") {
      let p = String(s.dropFirst(4)); if p.contains("..") { return r(nil, "no") }
      let f = dir.appendingPathComponent(p)
      DispatchQueue.global(qos: .userInitiated).async {
        let b = try? Data(contentsOf: f).base64EncodedString()
        DispatchQueue.main.async { b == nil ? r(nil, "missing " + p) : r(b, nil) }
      }
      return
    }
    log(s)
    if s.hasPrefix("done:") { UserDefaults.standard.set(true, forKey: "seeded"); seeding = false }
    if s.hasPrefix("fail:") { seeding = false }
    r(nil, nil)
  }

  /* ---- التنقل ---- */
  func webView(_ w: WKWebView, decidePolicyFor a: WKNavigationAction, decisionHandler d: @escaping (WKNavigationActionPolicy) -> Void) {
    guard let u = a.request.url else { return d(.cancel) }
    #if DEBUG_TEST
    if u.host == "localhost" { return d(.allow) }
    #endif
    if let t = a.targetFrame, !t.isMainFrame { return d(.allow) }
    if u.host == HOME.host || u.scheme == "about" || u.scheme == "blob" { return d(.allow) }
    if ["http", "https", "whatsapp", "tel", "mailto"].contains(u.scheme ?? ""), a.navigationType == .linkActivated || a.targetFrame == nil { UIApplication.shared.open(u) }
    d(.cancel)
  }
  func webView(_ w: WKWebView, createWebViewWith c: WKWebViewConfiguration, for a: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
    if let u = a.request.url, u.scheme == "https" || u.scheme == "http" { UIApplication.shared.open(u) }
    return nil
  }
  func webView(_ w: WKWebView, didFinish n: WKNavigation!) {
    log("finish " + (w.url?.absoluteString ?? ""))
    #if DEBUG_TEST
    if ["/beitna", "/beitna/"].contains(w.url?.path ?? ""), let js = UserDefaults.standard.string(forKey: "js"), let src = try? String(contentsOfFile: js, encoding: .utf8) {
      w.callAsyncJavaScript(src, arguments: [:], in: nil, in: .page) { r in switch r { case .success(let v): self.log("js \(v)"); case .failure(let e): self.log("jserr \(e)") } }
    }
    #endif
  }
  func webView(_ w: WKWebView, didFail n: WKNavigation!, withError e: Error) { log("fail \(e)") }
  func webView(_ w: WKWebView, didFailProvisionalNavigation n: WKNavigation!, withError e: Error) {
    log("failp \(e)")
    let x = e as NSError; if x.code == NSURLErrorCancelled || (x.domain == "WebKitErrorDomain" && x.code == 102) { return }
    showOffline()
  }
  // الآيفون قفل اللعبة من ورا (ذاكرة): بنفتحها تاني، واللعبة نفسها بترجّعه البيت
  func webViewWebContentProcessDidTerminate(_ w: WKWebView) {
    log("terminated"); crashes = crashes.filter { Date().timeIntervalSince($0) < 120 } + [Date()]
    if crashes.count > 3 { crashes = []; showOffline("اللعبة قفلت كذا مرة ورا بعض. اقفل التطبيقات التانية وجرّب تاني.") } else { home() }
  }
  func showOffline(_ t: String = "مفيش نت، واللعبة محتاجة نت عشان تفتح.") {
    offline?.removeFromSuperview()
    let v = UIView(frame: view.bounds); v.autoresizingMask = [.flexibleWidth, .flexibleHeight]; v.backgroundColor = NAVY
    let l = UILabel(); l.text = t; l.textColor = .white; l.numberOfLines = 0; l.textAlignment = .center; l.font = .systemFont(ofSize: 18, weight: .semibold)
    let b = UIButton(type: .system); b.setTitle("جرّب تاني", for: .normal); b.titleLabel?.font = .systemFont(ofSize: 18, weight: .bold); b.setTitleColor(.white, for: .normal)
    b.backgroundColor = UIColor(red: 0.886, green: 0.341, blue: 0.298, alpha: 1); b.layer.cornerRadius = 14
    b.addAction(UIAction { [weak self] _ in self?.offline?.removeFromSuperview(); self?.offline = nil; self?.home() }, for: .touchUpInside)
    let s = UIStackView(arrangedSubviews: [l, b]); s.axis = .vertical; s.spacing = 22; s.translatesAutoresizingMaskIntoConstraints = false; v.addSubview(s)
    NSLayoutConstraint.activate([s.centerYAnchor.constraint(equalTo: v.centerYAnchor), s.leadingAnchor.constraint(equalTo: v.leadingAnchor, constant: 36), s.trailingAnchor.constraint(equalTo: v.trailingAnchor, constant: -36), b.heightAnchor.constraint(equalToConstant: 52)])
    view.addSubview(v); offline = v
  }

  /* ---- المايك والرسايل ---- */
  func webView(_ w: WKWebView, requestMediaCapturePermissionFor o: WKSecurityOrigin, initiatedByFrame f: WKFrameInfo, type: WKMediaCaptureType, decisionHandler d: @escaping (WKPermissionDecision) -> Void) {
    d(o.host == HOME.host && type == .microphone ? .grant : .deny)   // إذن الآيفون نفسه بيظهر مرة واحدة أول ما المايك يتفتح
  }
  func ask(_ m: String, _ text: String?, _ cancel: Bool, _ done: @escaping (Bool, String?) -> Void) {
    if presentedViewController != nil { return done(false, nil) }
    let a = UIAlertController(title: nil, message: m, preferredStyle: .alert)
    if let t = text { a.addTextField { $0.text = t } }
    if cancel { a.addAction(UIAlertAction(title: "إلغاء", style: .cancel) { _ in done(false, nil) }) }
    a.addAction(UIAlertAction(title: "تمام", style: .default) { _ in done(true, a.textFields?.first?.text) })
    present(a, animated: true)
  }
  func webView(_ w: WKWebView, runJavaScriptAlertPanelWithMessage m: String, initiatedByFrame f: WKFrameInfo, completionHandler c: @escaping () -> Void) { ask(m, nil, false) { _, _ in c() } }
  func webView(_ w: WKWebView, runJavaScriptConfirmPanelWithMessage m: String, initiatedByFrame f: WKFrameInfo, completionHandler c: @escaping (Bool) -> Void) { ask(m, nil, true) { ok, _ in c(ok) } }
  func webView(_ w: WKWebView, runJavaScriptTextInputPanelWithPrompt m: String, defaultText t: String?, initiatedByFrame f: WKFrameInfo, completionHandler c: @escaping (String?) -> Void) { ask(m, t ?? "", true) { ok, s in c(ok ? s : nil) } }
}
