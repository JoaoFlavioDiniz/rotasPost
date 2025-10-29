const express = require('express');
const app = express();
// Usamos o process.env.PORT para ser compatível com ambientes de produção,
// mas mantemos 8081 como fallback.
const PORT = process.env.PORT || 8081; 

const fs = require("fs");
// Importar 'path' é uma boa prática para construir caminhos de arquivo seguros
const path = require("path");

// Middleware CRÍTICO: Permite que o Express analise (parse) o corpo das requisições JSON (req.body)
app.use(express.json()); 

/*// Rota GET /produtos (Busca e Filtros)
app.get("/produtos", (req, res) => {
    try {
        // Usa o módulo 'path' para garantir que o caminho do arquivo seja resolvido corretamente
        const filePath = path.join(__dirname, "produtos.json");
        const data = fs.readFileSync(filePath, "utf-8");
        
        let produtos = JSON.parse(data);
        const { nomeProduto, precoMaximo, precoMinimo } = req.query;

        // --- Lógica de Filtragem ---
        if (nomeProduto) {
            const termoBusca = nomeProduto.toLowerCase();
            produtos = produtos.filter(produto => 
                produto.nome && produto.nome.toLowerCase().includes(termoBusca)
            );
        }

        if (precoMinimo) {
            const minimo = parseFloat(precoMinimo); 
            if (isNaN(minimo) || minimo < 0) {
                return res.status(400).json({ error: "O parâmetro 'precoMinimo' deve ser um número válido e não negativo." });
            }
            produtos = produtos.filter(produto => 
                typeof produto.preco === 'number' && produto.preco >= minimo
            );
        }

        if (precoMaximo) {
            const maximo = parseFloat(precoMaximo);
            if (isNaN(maximo) || maximo < 0) {
                return res.status(400).json({ error: "O parâmetro 'precoMaximo' deve ser um número válido e não negativo." });
            }
            produtos = produtos.filter(produto => 
                typeof produto.preco === 'number' && produto.preco <= maximo
            );
        }
        
        // Enviar a resposta final
        if (produtos.length > 0) {
            res.status(200).json(produtos);
        } else {
            res.status(404).json({ message: "Nenhum produto encontrado com os filtros aplicados." });
        }

    } catch (error) {
        if (error.code === 'ENOENT') {
            console.error("Erro: Arquivo 'produtos.json' não encontrado.");
            return res.status(500).json({ error: "Erro interno no servidor: Arquivo de dados não encontrado." });
        }
        
        console.error("Erro ao processar a requisição GET: ", error);
        res.status(500).json({ error: "Erro interno no servidor ao processar os produtos!" });
    }
});
    aqui termina a rota GET */

// Rota POST /produtos (Criação de Produto)
app.post("/produtos", (req, res) => {
    // 1. Define o caminho do arquivo
    const filePath = path.join(__dirname, "produtos.json");

    try {
        // 2. Obtém e valida os dados do corpo da requisição (req.body)
        const { nome, preco } = req.body;
        const precoNumerico = parseFloat(preco);
        
        if (!nome || typeof nome !== 'string' || nome.trim() === "") {
            return res.status(400).json({ error: "O campo 'nome' do produto é obrigatório e deve ser uma string não vazia." });
        }
        
        if (isNaN(precoNumerico) || precoNumerico < 0) {
            return res.status(400).json({ error: "O campo 'preco' é obrigatório e deve ser um número válido e não negativo." });
        }

        // 3. Estruturando o novo produto
        const novoProduto = {
            // Em uma aplicação real, seria ideal gerar um ID aqui
            nome: nome.trim(),
            preco: precoNumerico
        };
        
        // 4. Lendo os produtos existentes
        let produtos = [];
        try {
            const data = fs.readFileSync(filePath, "utf-8");
            produtos = JSON.parse(data);
        } catch (readError) {
            // Se o arquivo não existir ou estiver vazio, assume uma lista vazia
            if (readError.code !== 'ENOENT') {
                throw readError; // Lança outros erros de leitura ou parsing
            }
        }
        
        // 5. Adicionando o novo produto à lista
        produtos.push(novoProduto);

        // 6. Escrevendo a lista atualizada no arquivo JSON (indentado com 4 espaços)
        fs.writeFileSync(filePath, JSON.stringify(produtos, null, 4));

        // 7. Enviar a resposta de sucesso (201 Created)
        res.status(201).json({
            message: "Produto cadastrado com sucesso",
            produto: novoProduto
        });

    } catch (error) {
        console.error("Erro ao cadastrar o produto:", error);
        res.status(500).json({ error: "Erro interno no servidor ao cadastrar produto" });
    }
});

// Iniciar o servidor
app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
    //console.log(`GET /produtos?nomeProduto=exemplo`);
    console.log(`POST /produtos (JSON body: { "nome": "Novo Item", "preco": 100.00 })`);
});
