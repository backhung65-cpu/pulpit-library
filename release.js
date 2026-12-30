(() => {
  const at = (v, name) => "https://github.com/backhung65-cpu/pulpit-library/releases/download/v" + v + "/" + name;
  window.RELEASE = { version: "0.3.0", files: {
    win: { version: "0.3.0", url: at("0.3.0", "PulpitLibrary-Setup-0.3.0.exe"), size: "140MB", sha256: "18cbcf76c15f0e0e4911d8fed0e75e0c20223b9777e774bf69976ceca73bade4" },
    apple: { version: "0.2.0", url: at("0.2.0", "PulpitLibrary-0.2.0-mac-apple.dmg"), size: "185MB", sha256: "9f92856c8f5901c6573c54a77d3be6fbcb0f1ea08f33828bc6e056a6bd51fba9" },
    intel: { version: "0.2.0", url: at("0.2.0", "PulpitLibrary-0.2.0-mac-intel.dmg"), size: "194MB", sha256: "b9a0579e1b5560d8dde413dd6e546d0ffb32d52d06f2c65505fbb6c2aea730f4" },
  } };
})();
