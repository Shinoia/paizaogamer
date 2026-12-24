# Ajuda Paizão

Site: https://ajudapaizao.com.br (domínio próprio, registrado no Registro.br; o arquivo CNAME liga o domínio ao GitHub Pages).

Site de impressão 3D e corte a laser para quem está começando. Leve, sem biblioteca e sem fonte externa.

| Página | O que faz |
|---|---|
| `index.html` | Início, com as 4 seções |
| `configuracao.html` | Configuração: digita o modelo da impressora e o tipo de peça: mostra filamento, configuração e fatiador |
| `erro.html` | Erro: envia a foto do defeito: a IA Gemini (via planilha) aponta o problema e a solução. Sem conta: 1 por aparelho (máx. 30/dia no site); com conta: 5 por dia |
| `cursos.html` | Curso Completo (9 módulos, 40 aulas, testes; conteúdo em `completo.js`), Curso de Inkscape (6 módulos, 20 aulas, `inkscape.js`, CC BY-SA, baseado no Inkscape Beginners' Guide) + 6 cursos rápidos, 26 aulas. Todas as aulas livres; com conta o progresso fica salvo |
| `ferramentas.html` | Custo da peça, e-steps, fluxo, metros ↔ gramas e defeitos |
| `corte-laser.html` | Corte laser: 11 modelos de caixa com encaixes (SVG e DXF) |
| `caixa3d.html` | Caixa 3D: 3 modelos de caixa para imprimir (STL) |
| `caixa.html` | Só redireciona para `corte-laser.html` (endereço antigo) |
| `privacidade.html` | Política de privacidade |
| `admin.html` | Painel: ADMIN vê contas e progresso; SUPREME libera, troca perfil, zera senha, vê como e exclui |

## Login

Igual ao Bateu Gabarito, sem professor: nick, senha, nome, telefone, e-mail, CEP e número.
Fica na planilha Google, via Apps Script (`apps-script/Codigo.gs`).

1. Cole `apps-script/Codigo.gs` no Apps Script da planilha e rode **executar**.
2. Implantar → Nova implantação → App da web → acesso **Qualquer pessoa**.
3. Cole a URL terminada em `/exec` na linha `API_URL` do `app.js`.
4. Para a análise de foto: crie uma chave grátis em aistudio.google.com/apikey e salve em Configurações do projeto → Propriedades do script, nome `GEMINI_KEY`.

Versão: site 0027 · planilha 0008

SHINO @CQCFODA

## Arquivos extras

| Arquivo | Para que serve |
|---|---|
| `404.html` | Página "não encontrada" em português |
| `robots.txt` e `sitemap.xml` | Ajudam o Google a achar as páginas |
| `manifest.webmanifest` e `icone-*.png` | Ícone ao salvar o site na tela inicial do celular |
| `CNAME` | Liga o domínio ajudapaizao.com.br ao GitHub Pages |
