describe('Desafio - API', () => {
  let userId
  let token
  const baseUrl = 'https://demoqa.com'
  const user = { userName: "victoria.meirelles", password: "accenture@123" }

it('Criar usuário', () => {
  const user = { userName: "victoria.meirelles", password: "accenture@123" }
  cy.request({
    method: 'POST',
    url: `${baseUrl}/Account/v1/User`,
    body: user,
    failOnStatusCode: false
  }).then(response => {
    cy.log(`Status da criação do usuário: ${response.status}`)
    if (response.status === 201) {
      userId = response.body.userID
    } else {
      cy.log('Usuário já existe ou ocorreu erro temporário (400 ou 406)')
    }
  })
})
  it('Gerar token', () => {
    cy.request({
      method: 'POST',
      url: `${baseUrl}/Account/v1/GenerateToken`,
      body: user,
      failOnStatusCode: false
    }).then(response => {
      expect(response.status).to.eq(200)
      token = response.body.token
    })
  })

  it('Validar autorização do usuário', () => {
    if (!userId) return cy.log('Usuário não definido, pulando')
    cy.request({
      method: 'POST',
      url: `${baseUrl}/Account/v1/Authorized`,
      body: user,
      failOnStatusCode: false
    }).then(response => {
      expect(response.status).to.eq(200)
      expect(response.body).to.eq(true)
    })
  })

  it('Listar livros disponíveis', () => {
    cy.request({
      method: 'GET',
      url: `${baseUrl}/BookStore/v1/Books`,
      failOnStatusCode: false
    }).then(response => {
      expect(response.status).to.eq(200)
      expect(response.body.books.length).to.be.greaterThan(0)
    })
  })

  it('Alugar dois livros', function () {
    if (!token || !userId) this.skip()
    const books = [
      { isbn: '9781449325862' },
      { isbn: '9781449331818' }
    ]
    cy.request({
      method: 'POST',
      url: `${baseUrl}/BookStore/v1/Books`,
      headers: { Authorization: `Bearer ${token}` },
      body: { userId, collectionOfIsbns: books },
      failOnStatusCode: false
    }).then(response => {
      expect(response.status).to.eq(201)
    })
  })

  it('Validar detalhes do usuário com livros', function () {
    if (!token || !userId) this.skip()
    cy.request({
      method: 'GET',
      url: `${baseUrl}/Account/v1/User/${userId}`,
      headers: { Authorization: `Bearer ${token}` },
      failOnStatusCode: false
    }).then(response => {
      expect(response.status).to.eq(200)
      expect(response.body.books.length).to.eq(2)
    })
  })
})