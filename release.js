(() => {
  const at = (v, name) => "https://github.com/backhung65-cpu/pulpit-library/releases/download/v" + v + "/" + name;
  window.RELEASE = { version: "0.3.0", files: {
    win: { version: "0.3.0", url: at("0.3.0", "PulpitLibrary-Setup-0.3.0.exe"), size: "140MB", sha256: "18cbcf76c15f0e0e4911d8fed0e75e0c20223b9777e774bf69976ceca73bade4" },
    apple: { version: "0.3.0", url: at("0.3.0", "PulpitLibrary-0.3.0-mac-apple.zip"), size: "166MB", sha256: "71d157028442df0cbd9b5a19ba8be0c8261f6a68525cba20240ed47afc6a9dfe" },
    intel: { version: "0.3.0", url: at("0.3.0", "PulpitLibrary-0.3.0-mac-intel.zip"), size: "173MB", sha256: "d7c1c1b9197d99f0bf6ae7c8303a86d0cb63fd5e9c6779fe96525e3cc5de81fa" },
  } };
})();
