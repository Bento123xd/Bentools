"use strict";

const { contextBridge, ipcRenderer } = require("electron");

const chamar = (nome) => (arg) => ipcRenderer.invoke(`auth:${nome}`, arg);

contextBridge.exposeInMainWorld("masmorraDesktop", {
  kind: "desktop",
  platform: process.platform,
  register: chamar("register"),
  login: chamar("login"),
  logout: chamar("logout"),
  current: chamar("current"),
  saveResult: chamar("saveResult"),
  ranking: chamar("ranking"),
  atualizacao: {
    estado: () => ipcRenderer.invoke("upd:estado"),
    procurar: () => ipcRenderer.invoke("upd:procurar"),
    instalar: () => ipcRenderer.invoke("upd:instalar"),
    adiar: () => ipcRenderer.invoke("upd:adiar"),
    aoMudar: (fn) => { ipcRenderer.on("upd:estado", (_e, estado) => fn(estado)); }
  }
});
