
const fs = require("node:fs");
const vm = require("node:vm");
const assert = require("node:assert/strict");
const { test } = require("node:test");

const html = fs.readFileSync("index.html", "utf8");
const script = html.match(/<script>([\s\S]*?)<\/script>/i);

if (!script) {
  throw new Error("Não foi encontrado o script do NANET.");
}

function executarBusca(valor) {
  const elementos = {
    produto: { value: valor },
    resultado: { textContent: "", innerHTML: "" }
  };

  const contexto = {
    document: {
      getElementById(id) {
        return elementos[id];
      }
    }
  };

  vm.createContext(contexto);
  vm.runInContext(script[1], contexto);
  vm.runInContext("buscar()", contexto);

  return elementos.resultado;
}

test("Pesquisa produto e confere preço e estoque", () => {
  const resultado = executarBusca("Fone Bluetooth TWS");

  assert.match(resultado.innerHTML, /Fone Bluetooth TWS/);
  assert.match(resultado.innerHTML, /159\.90/);
  assert.match(resultado.innerHTML, /50 unidades/);
});

test("Pesquisa sem diferenciar maiúsculas e minúsculas", () => {
  const resultado = executarBusca("fOnE bLuEtOoTh");

  assert.match(resultado.innerHTML, /Fone Bluetooth TWS/);
});

test("Pesquisa usando parte do nome", () => {
  const resultado = executarBusca("Bluetooth");

  assert.match(resultado.innerHTML, /Fone Bluetooth TWS/);
  assert.match(resultado.innerHTML, /Caixa Bluetooth Compacta/);
});

test("Exibe mensagem quando a pesquisa está vazia", () => {
  const resultado = executarBusca("   ");

  assert.equal(
    resultado.textContent,
    "Digite o nome de um produto."
  );
});

test("Exibe mensagem quando o produto não existe", () => {
  const resultado = executarBusca("Monitor NANET X900");

  assert.equal(
    resultado.textContent,
    "Nenhum produto encontrado."
  );
});
