# Flying Tokens FX

A Foundry VTT v14 module that makes flying tokens look like they are flying: the image lifts off its square, bobs gently and casts a ground shadow that moves farther away and softens as the token climbs.

[Português abaixo](#português)

## Features

- By default a token flies when its movement action is **Fly** and it is above the floor of its level. You can use either condition alone, or any of the two.
- The shadow is a [Token Magic FX](https://github.com/Feu-Secret/Tokenmagic) filter applied on each screen only. Nothing is written to the token, so its other effects are untouched.
- Flying mounts carry their riders along (with [Rideable](https://foundryvtt.com/packages/Rideable)).
- World options for the trigger, shadow strength and hover height. Each player can turn the animation off.
- A checkbox in the token's **Appearance** tab turns the effect off for that token.

## Requirements

- Foundry VTT v14
- Token Magic FX 0.8.4 or newer (which needs libWrapper)

## Good to know

- Only the token image is lifted. The selection border, nameplate and bars stay on the token's square.
- Whether a player can see a high token is decided by Foundry, not by this module. Light radius also applies vertically: enable Global Illumination or use a larger light if flying tokens vanish.
- Movement modules that draw their own shadow may show a second one while a token is moving.

## Português

Módulo para Foundry VTT v14 que faz tokens voando parecerem voar: a imagem sai do chão, flutua de leve e projeta uma sombra que fica mais distante e difusa quanto mais alto o token está.

- Por padrão, o efeito liga com o modo de movimento **voar** e elevação acima do chão do andar. Dá para usar só um dos dois, ou qualquer um.
- A sombra é um filtro do Token Magic FX aplicado só na tela de cada um. Nada é gravado no token, e os outros efeitos dele continuam.
- Com o Rideable, quem está montado acompanha a montaria.
- O mestre ajusta o gatilho, a força da sombra e o tamanho da flutuação. Cada jogador pode desligar a animação.
- A aba **Aparência** do token tem uma caixa para desligar o efeito nele.

Requer o Token Magic FX 0.8.4 ou mais novo (que usa o libWrapper).

## Releasing

Update `version` in `module.json`, push, then publish a GitHub release whose tag is that same version (no `v` prefix). The files are built and attached automatically.

## License

[MIT](LICENSE)
