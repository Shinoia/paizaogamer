# Paizão Gamer

Site de impressão 3D e corte a laser para quem está começando. Leve, sem biblioteca e sem fonte externa.

| Página | O que faz |
|---|---|
| `index.html` | Início, com as 4 seções |
| `assistente.html` | Digita o modelo da impressora e o tipo de peça: mostra filamento, configuração e fatiador |
| `cursos.html` | 5 cursos, 22 aulas. Sem conta: 1ª aula de cada curso. Com conta grátis: tudo, com progresso salvo |
| `ferramentas.html` | Custo da peça, e-steps, fluxo, metros ↔ gramas e defeitos |
| `caixa.html` | Caixa com encaixes para corte a laser (SVG e DXF) |
| `privacidade.html` | Política de privacidade |
| `admin.html` | Painel: ADMIN vê contas e progresso; SUPREME libera, troca perfil, zera senha, vê como e exclui |

## Login

Igual ao Bateu Gabarito, sem professor: nick, senha, nome, telefone, e-mail, CEP e número.
Fica na planilha Google, via Apps Script (`apps-script/Codigo.gs`).

1. Cole `apps-script/Codigo.gs` no Apps Script da planilha e rode **executar**.
2. Implantar → Nova implantação → App da web → acesso **Qualquer pessoa**.
3. Cole a URL terminada em `/exec` na linha `API_URL` do `app.js`.

Versão: site 0004 · planilha 0002

SHINO @CQCFODA
