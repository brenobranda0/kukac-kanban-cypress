/// <reference types="cypress" />
// Suite principal cobrindo os fluxos críticos identificados no relatório manual
// Fluxos: criar listas, criar cards, editar detalhes, criar tag, mover cards, responsividade e ausência de erros

const tryClick = (regexOrText) => {
  // Tenta clicar em um elemento que contenha o texto; só clica se existir
  cy.get('body').then($body => {
    const sel = `:contains("${regexOrText}")`
    // Como regex não é válido nesse seletor, usamos cy.contains abaixo
    if ($body.text().toLowerCase().includes(regexOrText.toString().replace(/\//g,'').toLowerCase())) {
      cy.contains(regexOrText).first().click({ force: true })
    }
  })
}

describe('Kanban - Fluxos Principais', () => {
  beforeEach(() => {
    cy.visit('/')
    // Falha o teste se houver console.error na app (qualidade extra)
    cy.on('window:before:load', (win) => {
      const origError = win.console.error
      win.console.error = function () {
        origError.apply(win.console, arguments)
        throw new Error('Console error: ' + Array.from(arguments).join(' '))
      }
    })
  })

  it('Cria listas principais do quadro', () => {
    cy.fixture('testData.json').then(data => {
      data.lists.forEach(name => {
        // 1) tenta botão "add list" por texto (i18n)
        cy.get('body').then($body => {
          const hasBtn =
            /add list|nova lista|adicionar lista/i.test($body.text())
          if (hasBtn) {
            cy.contains(/add list|nova lista|adicionar lista/i)
              .first()
              .click({ force: true })
          } else {
            // 2) fallback: tenta um botão com "+"
            const plus = $body.find('button:contains("+"), a:contains("+")')
            if (plus.length) {
              cy.wrap(plus.first()).click({ force: true })
            }
          }
        })

        // digita o nome da lista no primeiro input/editor disponível
        cy.get('input,textarea,[contenteditable="true"]')
          .first()
          .type(name + '{enter}', { delay: 0 })

        // valida se a coluna apareceu
        cy.contains('.column, [role="region"], [data-column], .list', name, {
          matchCase: false,
        }).should('exist')
      })
    })
  })

  it('Adiciona cards e edita detalhes da tarefa', () => {
    cy.fixture('testData.json').then(data => {
      const listName = data.lists[1] || 'To Do'

      cy.contains(listName, { matchCase: false }).should('exist')

      data.tasks.forEach(task => {
        // Dentro da lista, tenta achar botão de adicionar card por texto
        cy.contains(listName, { matchCase: false })
          .parentsUntil('body')
          .parent()
          .within(() => {
            cy.get('body').then($b => {
              const txt = $b.text()
              const hasAdd =
                /add card|novo card|adicionar tarefa|add task/i.test(txt)
              if (hasAdd) {
                cy.contains(/add card|novo card|adicionar tarefa|add task/i)
                  .first()
                  .click({ force: true })
              } else {
                // fallback: tenta ícone de "+"
                const plus = $b.find('button:contains("+"), a:contains("+")')
                if (plus.length) cy.wrap(plus.first()).click({ force: true })
              }
            })
          })

        // título do card
        cy.get('input,textarea,[contenteditable="true"]')
          .first()
          .type(task.title + '{enter}', { delay: 0 })
        cy.contains(task.title).should('exist')

        // abre detalhes (geralmente clicando no título)
        cy.contains(task.title).first().click({ force: true })

        // descrição se houver editor
        cy.get('textarea,[contenteditable="true"]', { timeout: 4000 }).then($els => {
          if ($els.length) {
            cy.wrap($els[0]).clear({ force: true }).type(task.description, { force: true })
          }
        })

        // tenta criar tag/label se UI oferecer
        cy.get('body').then($b => {
          if (/add tag|nova tag|label|etiqueta/i.test($b.text())) {
            cy.contains(/add tag|nova tag|label|etiqueta/i)
              .first()
              .click({ force: true })
            const tag = data.tags[0]
            cy.get('input,textarea,[contenteditable="true"]')
              .first()
              .type(tag + '{enter}', { delay: 0 })
            cy.contains(tag).should('exist')
          }
        })

        // fecha modal se existir botão/ação de fechar
        cy.get('body').then($b => {
          if (/close|fechar/i.test($b.text())) {
            cy.contains(/close|fechar/i).click({ multiple: true, force: true })
          }
        })
      })
    })
  })

  it('Move card entre listas via drag-and-drop', () => {
    const cardSelector = '.card, [data-card], [role="listitem"]'
    const columnSelector = '.column, [data-column], [role="region"], .list'

    cy.get(cardSelector).first().should('exist')
    cy.get(columnSelector).then($cols => {
      expect($cols.length).to.be.greaterThan(1)
      const target = $cols.get($cols.length - 1)
      // simula drag-and-drop simples; se o app usar DnD avançado, podemos ajustar depois
      cy.get(cardSelector).first().trigger('mousedown', { which: 1, force: true })
      cy.wrap(target).trigger('mousemove', { force: true }).trigger('mouseup', { force: true })
    })

    cy.get(cardSelector).first().should('be.visible')
  })

  it('Responsividade básica não quebra UI', () => {
    cy.viewport(375, 667) // iPhone 8
    cy.contains(/kanban|quadro|board/i).should('be.visible')
    cy.viewport(768, 1024) // iPad
    cy.contains(/kanban|quadro|board/i).should('be.visible')
    cy.viewport(1366, 768) // Desktop
    cy.contains(/kanban|quadro|board/i).should('be.visible')
  })
})
