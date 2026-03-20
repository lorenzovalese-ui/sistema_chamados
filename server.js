import Fastify from 'fastify'
import { Pool } from 'pg'

// Configuração da Conexão com o Postgres
const sql = new Pool({
    user: "postgres",
    password: "senai",
    host: "localhost",
    port: 5432,
    database: "sistema_chamados"
})

const servidor = Fastify()

// Rota de teste
servidor.get('/status', async () => {
    return { status: "Servidor Online 🚀" }
})

// --- ROTAS DE USUÁRIOS ---

servidor.get('/usuarios', async () => {
    const resultado = await sql.query('select * from usuarios')
    return resultado.rows
})

servidor.post('/usuarios', async (request, reply) => {
    const nome = request.body.nome;
    const senha = request.body.senha;
    const email = request.body.email;

    if (!nome || !senha || !email) {
        return reply.status(400).send(
            {error: "nome, senha, email são obrigatórios!"}
        )
    }

    const resultado = await sql.query('INSERT INTO usuarios (nome, senha, email) VALUES ($1, $2, $3)', [nome, senha, email])       
    reply.status(201).send({mensagem: "Deu certo!"})
})

servidor.put('/usuarios/:id', async (request, reply) => {
    const { nome, senha, email } = request.body
    const { id } = request.params

    const existe = await sql.query('SELECT * FROM usuarios WHERE id = $1', [id])
    if (existe.rows.length === 0) {
        return reply.status(404).send({ error: `Usuário ${id} não encontrado` })
    }

    await sql.query(
        'UPDATE usuarios SET nome = $1, senha = $2, email = $3 WHERE id = $4',
        [nome, senha, email, id]
    )

    return reply.send({ message: "Usuário alterado!" })
})

servidor.delete('/usuarios/:id', async (request, reply) => {
    const { id } = request.params
    await sql.query('DELETE FROM usuarios WHERE id = $1', [id])
    return reply.status(204).send()
})

// --- ROTAS DE CHAMADOS ---

servidor.get('/chamados', async () => {
    const resultado = await sql.query('SELECT * FROM chamados')
    return resultado.rows
})

servidor.post('/chamados', async (request, reply) => {
    const { titulo, descricao, status, id_responsavel } = request.body

    if (!titulo || !id_responsavel) {
        return reply.status(400).send({ error: "Título e ID do responsável são obrigatórios!" })
    }

    // Usando responsavel_id para bater com seu CREATE TABLE
    await sql.query(
        'INSERT INTO chamados (titulo, descricao, status, responsavel_id) VALUES ($1, $2, $3, $4)',
        [titulo, descricao, status || 'aberto', id_responsavel]
    )

    return reply.status(201).send({ mensagem: "Chamado aberto!" })
})

servidor.put('/chamados/:id', async (request, reply) => {
    const { titulo, descricao, status } = request.body
    const { id } = request.params

    const existe = await sql.query('SELECT * FROM chamados WHERE id = $1', [id])
    if (existe.rows.length === 0) return reply.status(404).send({ error: "Chamado não existe" })

    await sql.query(
        'UPDATE chamados SET titulo = $1, descricao = $2, status = $3, atualizado_em = CURRENT_TIMESTAMP WHERE id = $4',
        [titulo, descricao, status, id]
    )

    return reply.send({ message: "Chamado atualizado!" })
})

// Inicialização do servidor
const start = async () => {
    try {
        await servidor.listen({ port: 3000, host: '0.0.0.0' })
        console.log("Servidor rodando na porta 3000 🚀")
    } catch (err) {
        servidor.log.error(err)
        process.exit(1)
    }
}

start()