(() => {
  const at = (v, name) => "https://github.com/backhung65-cpu/pulpit-library/releases/download/v" + v + "/" + name;
  window.RELEASE = { version: "0.4.0", files: {
    win: { version: "0.4.0", url: at("0.4.0", "PulpitLibrary-Setup-0.4.0.exe"), size: "140MB", sha256: "9ad25bea0127419ff547b14f9d5c85cf1a11e011df64865df43e20aa38fc8c52" },
    apple: { version: "0.4.0", url: at("0.4.0", "PulpitLibrary-0.4.0-mac-apple.zip"), size: "166MB", sha256: "5190a29b1c6f6b9485066ced6740fd06bdb8ed920bc299af98cefc31488dcbea" },
    intel: { version: "0.4.0", url: at("0.4.0", "PulpitLibrary-0.4.0-mac-intel.zip"), size: "173MB", sha256: "be7a592f09542b16ebfa365077b259668fa0d9d0da54db875fc2506041fde190" },
  } };
})();
