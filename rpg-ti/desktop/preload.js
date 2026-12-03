"use strict";

const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("masmorraDesktop", {
  kind: "desktop",
  platform: process.platform,
  atualizacao: {
    estado: () => ipcRenderer.invoke("upd:estado"),
    procurar: () => ipcRenderer.invoke("upd:procurar"),
    instalar: () => ipcRenderer.invoke("upd:instalar"),
    adiar: () => ipcRenderer.invoke("upd:adiar"),
    aoMudar: (fn) => { ipcRenderer.on("upd:estado", (_e, estado) => fn(estado)); }
  }
});
