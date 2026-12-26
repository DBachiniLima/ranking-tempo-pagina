// Trava visual de entrada. Senha guardada só como hash; aparelho lembra após acertar.
(async () => {
  const HASH = "0a0a80b74c33b9707b29e2d3e843ea0bdc28b9b2177791086fcc2e44d6063225";
  if (localStorage.getItem("ranking-tempo-ok") === HASH) return;
  document.documentElement.style.visibility = "hidden";
  const senha = prompt("Senha do ranking do tempo:");
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(senha || ""));
  const hex = [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
  if (hex === HASH) {
    localStorage.setItem("ranking-tempo-ok", HASH);
    document.documentElement.style.visibility = "";
  } else {
    document.body.innerHTML = "<main><p>Senha incorreta. Recarregue para tentar de novo.</p></main>";
    document.documentElement.style.visibility = "";
  }
})();
