# GOES EDITOR
Site estático. Abra `index.html`; não precisa de instalação.

## Estrutura
- `index.html` (conteúdo), `style.css` (visual), `script.js` (interações)
- `assets/images/`, `assets/audio/`, `assets/icons/`

## Imagens e áudio
| Arquivo | Situação |
|---|---|
| `assets/images/qualidade-antes-1.jpg` a `-4.jpg` | incluídos |
| `assets/images/qualidade-depois-1.jpg` a `-4.jpg` | incluídos (comparador e galeria) |
| `assets/icons/favicon.png` | provisório, pode trocar |
| `assets/images/tabela-precos.png` | incluída (valores das edições de vídeo) |
| `assets/audio/aura.mp3` | incluído |
| `assets/images/logo.png`, `perfil.png` | não recebidos e não usados; o logo é em SVG e texto |

Nomes em minúsculas, exatamente como acima.

O logo é um SVG (`class="mark"`) com o nome em texto, direto no `index.html`.

## Preços e textos
Edite o `index.html`. Os preços ficam abaixo do comentário `PREÇOS`.

## Novo comparador
Copie um bloco `<figure class="cmp">…</figure>` e troque os dois caminhos. Use antes e depois do mesmo tamanho, de preferência quadrados.

## Novo trabalho na galeria
Copie um `<button class="item">…</button>` e troque a imagem e o `alt`.

## GitHub Pages
1. Envie o **conteúdo** da pasta `goes-editor` para a raiz do repositório.
2. Em Settings > Pages, escolha "Deploy from a branch", `main`, `/ (root)`.
3. Depois de publicar, troque o `og:image` pelo endereço completo (`https://usuario.github.io/repo/assets/images/qualidade-depois-4.jpg`) para a prévia do link funcionar.
