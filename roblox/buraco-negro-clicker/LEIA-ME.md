# 🕳️ Buraco Negro Clicker (Roblox)

Jogo clicker com tema de buraco negro: clique para ganhar **Massa**, abra ovos, junte pets e tente tirar variantes raras.

## O que tem no jogo
- Um botão gigante de clique e um buraco negro enorme no mapa, que também pode ser clicado.
- 3 ovos: **Nebulosa**, **Supernova** e **Buraco Negro**. Cada ovo tem um pet **SECRETO** com chance de **1 em 10.000**.
- Variantes que cada pet pode receber ao nascer:
  - ✨ **Dourado**: 1 em 50 (x3)
  - 🌈 **Arco-íris**: 1 em 500 (x10, muda de cor)
  - 🕳️ **Matéria Escura**: 1 em 10.000 (x100, solta partículas)
- Quando alguém tira um pet de 1 em 10.000, aparece um anúncio para o servidor inteiro e a tela treme.
- Os pets seguem o jogador. Também tem inventário, botão "Equipar Melhores", lixeira, rebirth e auto clicker.
- Loja com gamepasses: 2x Massa, Super Sorte e Auto Clicker.
- O progresso é salvo automaticamente.

## Como instalar no Roblox Studio (uns 5 minutos)
1. Abra o **Roblox Studio** e crie um jogo novo com o modelo **Baseplate**.
2. Se a janela **Explorer** não estiver aparecendo, ative em **View → Explorer**.
3. Crie os 3 scripts abaixo. Para criar cada um, passe o mouse sobre o local indicado, clique no **+** e escolha o tipo:

| Arquivo deste projeto | Tipo no Studio | Onde criar | Nome |
|---|---|---|---|
| `Config.lua` | **ModuleScript** | ReplicatedStorage | `Config` (exatamente assim) |
| `GameServer.server.lua` | **Script** | ServerScriptService | `GameServer` |
| `ClientUI.client.lua` | **LocalScript** | StarterPlayer → StarterPlayerScripts | `ClientUI` |

4. Abra cada script no Studio, apague o que já vem escrito e cole o conteúdo do arquivo correspondente.
5. Clique em **Play** ▶️ para testar.

### Para o progresso salvar
Vá em **File → Game Settings → Security** e ative **Enable Studio Access to API Services**. O jogo precisa estar publicado (**File → Publish to Roblox**) para isso funcionar.

### Gamepasses (opcional)
Crie os gamepasses no Creator Hub (create.roblox.com) e cole os IDs em `Config.Gamepasses`. Enquanto o ID for `0`, o gamepass fica desativado. A exceção é o Auto Clicker, que com ID `0` fica liberado de graça para todo mundo.

## Como mudar o jogo
Tudo se ajusta no `Config`: preços, pets, chances, multiplicadores, custo do rebirth e o nome da moeda.
Para criar um ovo novo, copie um bloco de `Config.Eggs` e mude os valores.
