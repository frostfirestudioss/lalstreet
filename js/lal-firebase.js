(function () {
  'use strict';

  const configExistente = window.LAL_FIREBASE_CONFIG || null;
  const config = configExistente || {
    apiKey: 'AIzaSyBIy-LtfGhSId2NiSjriBIqhyLiUMOygbM',
    authDomain: 'la-l-cff2e.firebaseapp.com',
    projectId: 'la-l-cff2e',
    storageBucket: 'la-l-cff2e.firebasestorage.app',
    messagingSenderId: '551272929046',
    appId: '1:551272929046:web:c53e8716ebe3cd3ce2e237'
  };

  let app = null;
  let auth = null;

  function configurada() {
    return Boolean(config && config.apiKey && config.apiKey !== 'PEGA_AQUI_LA_API_KEY_DE_FIREBASE' && config.authDomain && config.projectId && config.appId);
  }

  function obtenerAuth() {
    if (!configurada()) return null;
    if (auth) return auth;
    if (typeof firebase === 'undefined') return null;
    app = firebase.apps && firebase.apps.length ? firebase.app() : firebase.initializeApp(config);
    auth = firebase.auth();
    return auth;
  }

  function actual() {
    const a = obtenerAuth();
    return a ? a.currentUser : null;
  }

  async function esperarAuth() {
    const a = obtenerAuth();
    if (!a) return null;
    if (a.currentUser) return a.currentUser;
    return new Promise(function (resolve) {
      const timer = setTimeout(function () { try { unsub(); } catch (e) {} resolve(a.currentUser); }, 4000);
      const unsub = a.onAuthStateChanged(function (user) {
        clearTimeout(timer);
        try { unsub(); } catch (e) {}
        resolve(user || null);
      });
    });
  }

  function actionCodeSettings() {
    return {
      url: 'https://lalstreet.es/',
      handleCodeInApp: true
    };
  }

  async function registrar(email, pass) {
    const a = obtenerAuth();
    if (!a) throw new Error('La verificación por correo no está configurada.');
    const cred = await a.createUserWithEmailAndPassword(email, pass);
    if (cred && cred.user) {
      await cred.user.sendEmailVerification(actionCodeSettings());
    }
    return cred.user;
  }

  async function iniciarSesion(email, pass) {
    const a = obtenerAuth();
    if (!a) throw new Error('La verificación por correo no está configurada.');
    const cred = await a.signInWithEmailAndPassword(email, pass);
    if (cred && cred.user) await cred.user.reload();
    return cred.user;
  }

  async function reenviarVerificacion() {
    const a = obtenerAuth();
    if (!a) throw new Error('La verificación por correo no está configurada.');
    const user = a.currentUser;
    if (!user) throw new Error('Inicia sesión para reenviar el correo.');
    await user.sendEmailVerification(actionCodeSettings());
  }

  async function recargarUsuario() {
    const a = obtenerAuth();
    if (!a) return null;
    const user = a.currentUser;
    if (!user) return null;
    await user.reload();
    return a.currentUser;
  }

  async function aplicarCodigo(oobCode) {
    const a = obtenerAuth();
    if (!a) throw new Error('La verificación por correo no está configurada.');
    const info = await a.checkActionCode(String(oobCode || ''));
    await a.applyActionCode(String(oobCode || ''));
    if (a.currentUser) await a.currentUser.reload();
    return { info: info, user: a.currentUser };
  }

  async function cerrarSesion() {
    const a = obtenerAuth();
    if (!a) return;
    await a.signOut();
  }

  window.LALFirebase = {
    config: config,
    configurada: configurada,
    obtenerAuth: obtenerAuth,
    actual: actual,
    esperarAuth: esperarAuth,
    registrar: registrar,
    iniciarSesion: iniciarSesion,
    reenviarVerificacion: reenviarVerificacion,
    recargarUsuario: recargarUsuario,
    aplicarCodigo: aplicarCodigo,
    cerrarSesion: cerrarSesion
  };
})();
