/* Hace las cuentas en un hilo aparte, para que la página no se pare mientras el motor busca.
   const calculo = Calculo({ dibujo, pasivas, ejercitos }); calculo.plan(pedido) -> promesa. Un pedido nuevo cancela el anterior, que queda en null. */
function Calculo(datos) {
  // Los navegadores no dejan cargar un archivo suelto como hilo al abrir la página con doble clic. Llevando el texto de las funciones sí
  const texto = `${Arbol}\n${Motor}\n${Plan}\nlet plan;
onmessage = ({ data }) => {
  if (data.dibujo) { const A = Arbol(data.dibujo, data.pasivas); plan = Plan(Motor(A.motor, data.ejercitos.tablas), A, data.ejercitos); return; }
  try { postMessage({ plan: plan(data) }); } catch (e) { postMessage({ fallo: String(e.stack || e) }); }
};`;
  const url = URL.createObjectURL(new Blob([texto], { type: "text/javascript" }));
  let hilo = null, espera = null;
  function arranca() {
    hilo = new Worker(url);
    hilo.postMessage(datos);
    hilo.onmessage = ({ data }) => { const e = espera; espera = null; data.fallo ? e?.falla(Error(data.fallo)) : e?.cumple(data.plan); };
    hilo.onerror = (e) => { espera?.falla(Error(e.message)); espera = null; };
  }
  arranca();
  return {
    plan(pedido) {
      if (espera) { hilo.terminate(); espera.cumple(null); espera = null; arranca(); }
      return new Promise((cumple, falla) => { espera = { cumple, falla }; hilo.postMessage(pedido); });
    },
  };
}
