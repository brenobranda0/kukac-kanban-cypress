// Reusable helpers and resilient selectors for i18n variations
// Usage: cy.clickFirst(['Add list','Nova lista','Adicionar lista'])
Cypress.Commands.add('clickFirst', (labels) => {
  const candidates = Array.isArray(labels) ? labels : [labels]
  let found = false
  candidates.forEach((label) => {
    if (found) return
    cy.get('body').then($body => {
      if ($body.find(`button:contains("${label}")`).length) {
        found = true
        cy.contains('button', label).first().click({ force: true })
      }
    })
  })
  cy.then(() => {
    if (!found) {
      // Fallback: try any element containing the text
      candidates.forEach((label) => {
        if (found) return
        cy.contains(label, { matchCase: false }).first().click({ force: true })
        found = true
      })
    }
  })
})

Cypress.Commands.add('getByPlaceholders', (placeholders) => {
  const list = Array.isArray(placeholders) ? placeholders : [placeholders]
  let chain = cy.get('body')
  list.forEach(ph => {
    chain = chain.then($body => {
      const sel = `[placeholder="${ph}"]`
      if ($body.find(sel).length) return cy.get(sel).first()
      return cy.wrap($body)
    })
  })
  return chain
})

// Capture console errors to fail test if unexpected errors occur
Cypress.Commands.add('failOnConsoleError', () => {
  cy.on('window:before:load', (win) => {
    const origError = win.console.error
    win.console.error = function () {
      origError.apply(win.console, arguments)
      throw new Error('Console error: ' + Array.from(arguments).join(' '))
    }
  })
})

import 'cypress-drag-drop'
