const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken'); // 💡 Movido para o topo para a função verificaJWT conseguir ler!

const modeloTarefa = require('../models/tarefa');
// 🟢 CORRIGIDO: Agora aponta exatamente para 'users' (com S), igual ao seu arquivo do VS Code!
const userModel = require('../models/users'); 

router.post('/post', async (req, res) => {
    const objetoTarefa = new modeloTarefa({
        descricao: req.body.descricao,
        statusRealizada: req.body.statusRealizada
    });
    try {
        const tarefaSalva = await objetoTarefa.save();
        res.status(200).json(tarefaSalva);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

function verificaUsuarioSenha(req, res, next) {
    if (req.body && req.body.nome === 'branqs' && req.body.senha === '1234') {
        next();
    } else {
        return res.status(401).json({ auth: false, message: 'Usuario ou Senha incorreta' });
    }
}

function verificaJWT(req, res, next) {
    const token = req.headers['id-token'];
    if (!token) return res.status(401).json({ auth: false, message: 'Token nao fornecido' });
    
    jwt.verify(token, 'segredo', function (err, decoded) {
        if (err) return res.status(500).json({ auth: false, message: 'Falha !' });
        next();
    });
}

router.get('/getAll', verificaJWT, async (req, res, next) => {
    try {
        const resultados = await modeloTarefa.find();
        res.json(resultados);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.delete('/delete/:id', async (req, res) => {
    try {
        const resultado = await modeloTarefa.findByIdAndDelete(req.params.id);
        res.json(resultado);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

router.patch('/update/:id', async (req, res) => {
    try {
        const id = req.params.id;
        const novaTarefa = req.body;
        const options = { new: true };
        const result = await modeloTarefa.findByIdAndUpdate(id, novaTarefa, options);
        res.json(result);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

router.post('/login', async (req, res) => {
    try {
        // Busca o usuário de forma dinâmica na sua tabela do MongoDB Atlas
        const data = await userModel.findOne({ 'nome': req.body.nome });
        
        if (data != null && data.senha === req.body.senha) {
            // 💡 CORRIGIDO: Trocado req.body.user por data.nome para gerar o Token certo
            const token = jwt.sign({ id: data.nome }, 'segredo', { expiresIn: 300 });
            return res.json({ auth: true, token: token });
        }
        
        return res.status(401).json({ auth: false, message: 'Login invalido!' });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
});

module.exports = router;