# Flying Tokens FX

A Foundry VTT v14 module that makes flying tokens look airborne: the token image lifts off its square, bobs gently and casts a shadow on the ground. The higher the token, the farther and softer the shadow.

[Português abaixo](#português)

## Demonstration

![A token flying 50 ft above the ground, bobbing over its shadow](docs/demo.webp)

## Requirements

- Foundry VTT v14 (tested on 14.371 with dnd5e 6.1.2)
- [Token Magic FX](https://github.com/Feu-Secret/Tokenmagic) 0.8.4 or newer, which needs libWrapper

## Installation

1. On the Foundry setup screen, open **Add-on Modules** and click **Install Module**.
2. Paste this address into the **Manifest URL** field and install:

   ```
   https://github.com/IgormBonfim/flying-tokens-fx/releases/latest/download/module.json
   ```

3. In your world, enable **Flying Tokens FX** and **Token Magic FX** under **Manage Modules**.

## Usage

By default a token needs two things to fly:

1. **Fly movement mode.** Right-click the token, open the movement action selector and choose **Fly**.
2. **Elevation above the floor.** Type a value in the elevation field of the same menu.

The effect ends when the token lands, that is, when either condition stops being true. A flying creature standing on the ground keeps the fly mode and shows no effect.

To turn the effect off for a single token, open its configuration, go to the **Appearance** tab and check **Disable flight effect**. The same box exists in the prototype token.

## Settings

| Setting | Applies to | Default | What it does |
|---|---|---|---|
| Flight mode | World | Flight mode and token elevation | Which condition makes a token fly: both, only the fly mode, only elevation, or either one |
| Shadow strength | World | 1 (0 to 1.5) | Makes the shadow darker or lighter. At 0 there is no shadow |
| Floating strength | World | 1 (0 to 3) | How far the token bobs up and down. At 0 it stays still in the air |
| Animated floating | Each player | On | Turns the bobbing on or off on that screen only |

## How it behaves

- Elevation is measured from the floor of the token's level.
- The lift and the shadow grow quickly at low heights and stop growing at 20 grid squares (100 ft on a 5 ft grid).
- The effect is drawn on each screen from the token's own data. It saves nothing on the token, and other effects on it are kept. The only thing saved is the checkbox that disables it.
- Only the token image is lifted. The selection border, nameplate and bars stay on the token's square.
- With [Rideable](https://foundryvtt.com/packages/Rideable), riders float together with their flying mount and cast no shadow of their own.
- Interface available in English and Brazilian Portuguese.

## Troubleshooting

**Nothing happens.** Check that Token Magic FX is enabled, that the token is in fly mode and above the floor, and that **Disable flight effect** is unchecked. Spells such as Levitate may not change the movement mode; set it by hand.

**High tokens disappear.** Foundry decides what each player can see, and light radius also applies vertically. Enable **Global Illumination** on the scene or use a larger light.

**Two shadows while moving.** Movement modules that draw their own shadow may show a second one while a token is moving.

## Português

Módulo para Foundry VTT v14 que faz tokens voando parecerem estar no ar: a imagem sai do chão, flutua de leve e projeta uma sombra. Quanto mais alto o token, mais distante e difusa a sombra.

### Demonstração

![Um token voando a 50 pés do chão, flutuando sobre a própria sombra](docs/demo.webp)

### Requisitos

- Foundry VTT v14 (testado no 14.371 com dnd5e 6.1.2)
- [Token Magic FX](https://github.com/Feu-Secret/Tokenmagic) 0.8.4 ou mais novo, que usa o libWrapper

### Instalação

1. Na tela inicial do Foundry, abra **Add-on Modules** e clique em **Install Module**.
2. Cole este endereço no campo **Manifest URL** e instale:

   ```
   https://github.com/IgormBonfim/flying-tokens-fx/releases/latest/download/module.json
   ```

3. No seu mundo, ative o **Flying Tokens FX** e o **Token Magic FX** em **Gerenciar Módulos**.

### Uso

Por padrão, um token precisa de duas coisas para voar:

1. **Modo de movimento voar.** Clique com o botão direito no token, abra o seletor de modo de movimento e escolha **voar**.
2. **Elevação acima do chão.** Digite um valor no campo de elevação do mesmo menu.

O efeito acaba quando o token pousa, ou seja, quando uma das duas condições deixa de valer. Uma criatura voadora parada no chão continua no modo voar e não mostra o efeito.

Para desligar o efeito em um token só, abra a configuração dele, vá na aba **Aparência** e marque **Desativar efeito de voo**. A mesma caixa existe no token protótipo.

### Configurações

| Configuração | Vale para | Padrão | O que faz |
|---|---|---|---|
| Modo de voo | Mundo | Modo voo e elevação do token | Qual condição faz o token voar: as duas, apenas o modo voo, apenas a elevação ou qualquer uma |
| Força da sombra | Mundo | 1 (de 0 a 1,5) | Escurece ou clareia a sombra. Em 0, não há sombra |
| Força da flutuação | Mundo | 1 (de 0 a 3) | Quanto o token sobe e desce. Em 0, fica parado no ar |
| Flutuação animada | Cada jogador | Ligada | Liga ou desliga o sobe e desce apenas naquela tela |

### Como se comporta

- A elevação é contada a partir do chão do andar do token.
- A subida e a sombra crescem rápido nas primeiras alturas e param de crescer em 20 quadrados (100 pés em um grid de 5 pés).
- O efeito é desenhado em cada tela a partir dos dados do token. Ele não grava nada no token, e os outros efeitos continuam. A única coisa salva é a caixa que o desativa.
- Só a imagem do token sobe. A borda de seleção, o nome e as barras ficam no quadrado do token.
- Com o [Rideable](https://foundryvtt.com/packages/Rideable), quem está montado flutua junto com a montaria voadora e não tem sombra própria.
- Interface em inglês e português do Brasil.

### Problemas comuns

**Nada acontece.** Confira se o Token Magic FX está ativo, se o token está no modo voar e acima do chão, e se **Desativar efeito de voo** está desmarcado. Magias como Levitação podem não mudar o modo de movimento; mude à mão.

**Tokens altos somem.** Quem decide o que cada jogador vê é o Foundry, e o raio das luzes também vale na vertical. Ative a **Iluminação Global** na cena ou use uma luz maior.

**Duas sombras durante o movimento.** Módulos de movimento que desenham a própria sombra podem mostrar uma segunda enquanto o token anda.

## Releasing

Update `version` in `module.json`, push, then publish a GitHub release whose tag is that same version (no `v` prefix). The files are built and attached automatically.

## License

[MIT](LICENSE)
