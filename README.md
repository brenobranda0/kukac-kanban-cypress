# Kanban E2E - Cypress

Suite de testes end-to-end para o desafio do site **kanban-dusky-five.vercel.app**.

## Pré-requisitos
- Node.js 18+
- npm 9+

## Instalação
```bash
npm install
```

## Execução em modo interativo
```bash
npm run cy:open
```

## Execução em modo headless (CI)
```bash
npm test
```

## Estrutura
- `cypress/e2e/kanban.cy.js` — cenários principais (listas, cards, detalhes, tags, drag-and-drop, responsividade).
- `cypress/support/commands.js` — comandos reutilizáveis e proteções contra erros de console.
- `cypress/fixtures/testData.json` — massa de dados de exemplo.
- `cypress.config.js` — baseUrl e retries.
- `.github/workflows/ci.yml` — pipeline GitHub Actions (opcional).

## Dicas de Manutenção
- Ajuste seletores conforme o HTML do app (adicione `data-testid` no app caso possível).
- Prefira assertions claras: `should('contain.text', '...')`, `should('be.visible')` etc.
- Mantenha os testes independentes (cada `it` prepara seus dados).

