(() => {
  const at = (v, name) => "https://github.com/backhung65-cpu/pulpit-library/releases/download/v" + v + "/" + name;
  window.RELEASE = { version: "0.5.2", files: {
    win: { version: "0.5.2", url: at("0.5.2", "PulpitLibrary-Setup-0.5.2.exe"), size: "151MB", sha256: "f30eb69c90fca2aacb7fd17aca563ec91ba2059d87d25d317f8ce15db080f7e8" },
    apple: { version: "0.5.2", url: at("0.5.2", "PulpitLibrary-0.5.2-mac-apple.zip"), size: "173MB", sha256: "ff83a4281c9f459f63c584c51c2ae9795112da5bbedbad969fb191df349bf5d8" },
    intel: { version: "0.5.2", url: at("0.5.2", "PulpitLibrary-0.5.2-mac-intel.zip"), size: "180MB", sha256: "d59d8dcd3b49718b128ae018e66049a9be51e77072cd5b2d5c0b9b0fc54e9c72" },
  } };
})();
