(() => {
  const at = (v, name) => "https://github.com/backhung65-cpu/pulpit-library/releases/download/v" + v + "/" + name;
  window.RELEASE = { version: "0.5.0", files: {
    win: { version: "0.5.0", url: at("0.5.0", "PulpitLibrary-Setup-0.5.0.exe"), size: "151MB", sha256: "f0562359524f111c44ea196b433f5eff98855db62d4b78aecd7b8dd8905ab7de" },
    apple: { version: "0.5.0", url: at("0.5.0", "PulpitLibrary-0.5.0-mac-apple.zip"), size: "173MB", sha256: "a77727bd98b33787043bb03c3b4b6fd20eb4035de6addb22c222cd79d218ee74" },
    intel: { version: "0.5.0", url: at("0.5.0", "PulpitLibrary-0.5.0-mac-intel.zip"), size: "180MB", sha256: "d6417e4d5e1f9724f9a23d3808d294224684475065b43e2cc53a79bbef404906" },
  } };
})();
