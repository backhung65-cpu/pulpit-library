(() => {
  const at = (v, name) => "https://github.com/backhung65-cpu/pulpit-library/releases/download/v" + v + "/" + name;
  window.RELEASE = { version: "0.5.1", files: {
    win: { version: "0.5.1", url: at("0.5.1", "PulpitLibrary-Setup-0.5.1.exe"), size: "151MB", sha256: "3013842e1dad120b583d6ec84124a9cb0d6b842027d9736070c81a492f9a3838" },
    apple: { version: "0.5.1", url: at("0.5.1", "PulpitLibrary-0.5.1-mac-apple.zip"), size: "173MB", sha256: "d5a9f8ff623cd9d1a6012f6bb1030d974b78e80d1cbb27737f43116351764157" },
    intel: { version: "0.5.1", url: at("0.5.1", "PulpitLibrary-0.5.1-mac-intel.zip"), size: "180MB", sha256: "38bb0b1da5a34dd1b9b6a565585ab202bdc033062550f124071c0fcd34837eea" },
  } };
})();
