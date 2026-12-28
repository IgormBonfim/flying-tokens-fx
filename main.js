/* global Hooks, game, canvas */

/*
 * Flying Tokens FX: quem voa (por padrão, modo "voar" e acima do chão do andar) flutua e projeta sombra.
 * Tudo é desenhado em cada tela a partir dos dados do token: nada é gravado nele, então os outros efeitos
 * do Token Magic ficam intactos e todos os jogadores veem o mesmo.
 */

const ID = "flying-tokens-fx";

/** Marca o filtro criado por este módulo. Ele não tem filterId, então o Token Magic não o apaga. */
const MARCA = Symbol(ID);

/** Posição do filtro na ordem do Token Magic (o piso dele), para não inflar os ranks de outros efeitos. */
const ORDEM = 10000;

/** Constante de tempo (ms) da decolagem, do pouso e da troca de altura. */
const SUAVIZACAO = 160;

/** Duração (ms) de um ciclo de flutuação e amplitude em casas do grid. */
const CICLO = 2800;
const AMPLITUDE = 0.035;

const texto = (chave) => game.i18n.localize(`FLYINGTOKENSFX.${chave}`);

/** @type {Map<object, object>} Estado dos tokens que estão voando ou pousando. */
const voos = new Map();

let reavaliarTudo = true;
let tickerLigado = false;

/* -------------------------------------------- */
/*  Quem voa                                    */
/* -------------------------------------------- */

/** Elevação do token acima do chão do andar em que ele está. */
function alturaDoToken(documento) {
  const base = documento.parent?.levels?.get(documento.level)?.elevation?.base ?? 0;
  return Math.max(0, documento.elevation - base);
}

/** Se o token está montado, segundo o Rideable. */
function montado(documento) {
  return game.modules.get("Rideable")?.active === true && documento.flags.Rideable?.RidingFlag === true;
}

/** Token que carrega este, se houver. */
function montaria(documento) {
  return documento.parent?.tokens.find((t) => t.flags.Rideable?.RidersFlag?.includes(documento.id)) ?? null;
}

/** Fase da flutuação, para os tokens não subirem e descerem juntos. */
function fase(id) {
  let soma = 0;
  for (const letra of id) soma = (soma * 31 + letra.charCodeAt(0)) % 1000;
  return (soma / 1000) * Math.PI * 2;
}

/**
 * Aplica a regra escolhida nas configurações. Para quem está montado sem um token embaixo (em um tile), a
 * elevação vem do Rideable, então nas regras em que ela basta sozinha ela não conta.
 */
function estaVoando(documento, altura, cavalgando) {
  const voa = documento.movementAction === "fly";
  const elevado = altura > 0 && !cavalgando;
  switch (game.settings.get(ID, "gatilho")) {
    case "voar": return voa;
    case "elevacao": return elevado;
    case "qualquer": return voa || elevado;
    default: return voa && altura > 0;
  }
}

/**
 * Como o token deve voar, ou null se não estiver voando.
 * Quem está montado em outro token só acompanha a montaria, sem sombra própria.
 */
function situacao(documento, visitados = new Set()) {
  if (documento.getFlag(ID, "desligado")) return null;

  const cavalgando = montado(documento);
  const sobre = cavalgando ? montaria(documento) : null;
  if (sobre) {
    if (visitados.has(documento.id)) return null;
    visitados.add(documento.id);
    const daMontaria = situacao(sobre, visitados);
    return daMontaria && { ...daMontaria, sombra: false };
  }

  const altura = alturaDoToken(documento);
  if (!estaVoando(documento, altura, cavalgando)) return null;
  return { altura, fase: fase(documento.id), sombra: true };
}

/** Medidas do efeito em pixels do mapa. Crescem rápido nos primeiros metros e param em 20 casas. */
function medidas(altura) {
  const casa = canvas.dimensions.size;
  const t = Math.min(1, Math.log1p(altura / canvas.dimensions.distance) / Math.log(21));
  return {
    subida: casa * (0.14 + 0.3 * t),
    desvioX: casa * (0.07 + 0.25 * t),
    desvioY: casa * (0.05 + 0.13 * t),
    alfa: 0.65 - 0.3 * t,
    desfoque: 2 + 4 * t
  };
}

/* -------------------------------------------- */
/*  Desenho                                     */
/* -------------------------------------------- */

/**
 * Ergue a imagem na tela pelo pivô. A posição e a escala continuam sendo do Foundry, do dnd5e e de outros
 * módulos de movimento, sem disputa. O pivô gira junto com a imagem, então a rotação é compensada.
 */
function erguer(mesh, pixels) {
  const { x, y } = mesh.scale;
  if (!x || !y) return;
  const angulo = mesh.rotation;
  mesh.pivot.set((pixels * Math.sin(angulo)) / x, (pixels * Math.cos(angulo)) / y);
}

function criarSombra(token) {
  const Sombra = window.TokenMagic?.filterTypes?.shadow;
  if (!Sombra) return null;
  const filtro = new Sombra({
    filterType: "shadow",
    placeableId: token.id,
    placeableType: "Token",
    enabled: true,
    color: 0x000000,
    quality: 3,
    rank: ORDEM,
    zOrder: ORDEM
  });
  filtro[MARCA] = true;
  return filtro;
}

/** Deixa a sombra por último, para ela acompanhar o contorno já com os outros efeitos. */
function anexar(mesh, filtro) {
  const atuais = mesh.filters ?? [];
  if (atuais.at(-1) === filtro) return;
  mesh.filters = [...atuais.filter((f) => !f[MARCA]), filtro];
}

/** Remove só o filtro deste módulo. */
function retirarSombra(mesh) {
  if (!mesh.filters?.some((f) => f[MARCA])) return;
  const resto = mesh.filters.filter((f) => !f[MARCA]);
  mesh.filters = resto.length ? resto : null;
}

function sombrear(token, estado, subida) {
  estado.filtro ??= criarSombra(token);
  const filtro = estado.filtro;
  if (!filtro) return;

  const { atual, intensidade } = estado;
  // A sombra fica parada no chão: a distância até ela acompanha a flutuação.
  const x = atual.desvioX * intensidade;
  const y = subida + atual.desvioY * intensidade;
  filtro.distance = Math.hypot(x, y);
  filtro.rotation = (Math.atan2(y, x) * 180) / Math.PI;
  filtro.alpha = Math.min(1, atual.alfa * game.settings.get(ID, "forcaSombra")) * intensidade;
  if (Math.abs(filtro.blur - atual.desfoque) > 0.1) filtro.blur = atual.desfoque;
  filtro.padding = Math.ceil(filtro.distance + atual.desfoque * 4);
  anexar(token.mesh, filtro);
}

function pousar(mesh) {
  if (!mesh || mesh.destroyed) return;
  mesh.pivot.set(0, 0);
  retirarSombra(mesh);
}

/* -------------------------------------------- */
/*  Ciclo                                       */
/* -------------------------------------------- */

function reavaliar() {
  reavaliarTudo = false;
  for (const token of canvas.tokens.placeables) {
    if (token.isPreview) continue;
    const voo = situacao(token.document);
    let estado = voos.get(token);
    if (!voo) {
      if (estado) estado.ativo = false;
      continue;
    }
    const alvo = medidas(voo.altura);
    if (!estado) voos.set(token, (estado = { intensidade: 0, atual: { ...alvo }, mesh: null, filtro: null }));
    Object.assign(estado, { ativo: true, alvo, sombra: voo.sombra, fase: voo.fase });
  }
}

function passo() {
  if (!canvas.ready) return;
  if (reavaliarTudo) reavaliar();
  if (!voos.size) return;

  const k = 1 - Math.exp(-canvas.app.ticker.deltaMS / SUAVIZACAO);
  const amplitude = game.settings.get(ID, "flutuacao")
    ? canvas.dimensions.size * AMPLITUDE * game.settings.get(ID, "amplitude")
    : 0;
  const agora = performance.now();

  for (const [token, estado] of voos) {
    const mesh = token.mesh;
    if (token.destroyed || !mesh || mesh.destroyed) {
      voos.delete(token);
      continue;
    }
    // O token foi redesenhado (troca de imagem, por exemplo): o filtro antigo aponta para a imagem velha.
    if (estado.mesh !== mesh) {
      estado.mesh = mesh;
      estado.filtro = null;
      retirarSombra(mesh);
    }

    estado.intensidade += ((estado.ativo ? 1 : 0) - estado.intensidade) * k;
    if (!estado.ativo && estado.intensidade < 0.02) {
      pousar(mesh);
      voos.delete(token);
      continue;
    }
    for (const chave in estado.alvo) estado.atual[chave] += (estado.alvo[chave] - estado.atual[chave]) * k;

    const balanco = Math.sin((agora / CICLO) * Math.PI * 2 + estado.fase) * amplitude;
    const subida = (estado.atual.subida + balanco) * estado.intensidade;
    erguer(mesh, subida);

    if (estado.sombra) sombrear(token, estado, subida);
    else retirarSombra(mesh);
  }
}

/* -------------------------------------------- */
/*  Opção por token                             */
/* -------------------------------------------- */

/** Caixa para desligar o efeito, na aba Aparência da configuração do token (e do protótipo). */
function opcaoNoToken(app, elemento) {
  const aba = elemento.querySelector('.tab[data-tab="appearance"]');
  const nome = `flags.${ID}.desligado`;
  if (!aba || aba.querySelector(`[name="${nome}"]`)) return;

  const grupo = document.createElement("div");
  grupo.className = "form-group";
  grupo.innerHTML = `
    <label for="${app.id}-sem-voo">${texto("Token.Desligar")}</label>
    <div class="form-fields"><input type="checkbox" id="${app.id}-sem-voo" name="${nome}"></div>
    <p class="hint">${texto("Token.DesligarDica")}</p>`;
  grupo.querySelector("input").checked = Boolean(app.token.flags?.[ID]?.desligado);
  aba.append(grupo);
}

/* -------------------------------------------- */
/*  Ganchos                                     */
/* -------------------------------------------- */

Hooks.once("init", () => {
  const reavaliarDepois = () => { reavaliarTudo = true; };
  const registrar = (chave, nome, opcoes) => game.settings.register(ID, chave, {
    name: `FLYINGTOKENSFX.Ajustes.${nome}.Nome`,
    hint: `FLYINGTOKENSFX.Ajustes.${nome}.Dica`,
    config: true,
    ...opcoes
  });

  registrar("gatilho", "Gatilho", {
    scope: "world",
    type: String,
    choices: {
      ambos: "FLYINGTOKENSFX.Ajustes.Gatilho.Ambos",
      voar: "FLYINGTOKENSFX.Ajustes.Gatilho.Voar",
      elevacao: "FLYINGTOKENSFX.Ajustes.Gatilho.Elevacao",
      qualquer: "FLYINGTOKENSFX.Ajustes.Gatilho.Qualquer"
    },
    default: "ambos",
    onChange: reavaliarDepois
  });
  registrar("forcaSombra", "ForcaSombra", {
    scope: "world",
    type: Number,
    range: { min: 0, max: 1.5, step: 0.1 },
    default: 1
  });
  registrar("amplitude", "Amplitude", {
    scope: "world",
    type: Number,
    range: { min: 0, max: 3, step: 0.25 },
    default: 1
  });
  registrar("flutuacao", "Flutuacao", { scope: "client", type: Boolean, default: true });
});

for (const gancho of ["drawToken", "refreshToken", "createToken", "updateToken", "deleteToken"]) {
  Hooks.on(gancho, () => { reavaliarTudo = true; });
}

Hooks.on("canvasReady", () => {
  reavaliarTudo = true;
  if (tickerLigado) return;
  canvas.app.ticker.add(passo);
  tickerLigado = true;
});

Hooks.on("canvasTearDown", () => voos.clear());

Hooks.on("renderTokenConfig", opcaoNoToken);
Hooks.on("renderPrototypeTokenConfig", opcaoNoToken);
