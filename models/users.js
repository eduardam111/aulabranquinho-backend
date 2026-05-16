var mongoose = require('mongoose');

var userSchema = new mongoose.Schema({
    nome: {
        unique: true,
        type: String
    },
    senha: {
        type: String
    },
},
{
    versionKey: false,
    collection: 'users' // 💡 ISSO É OBRIGATÓRIO: Força o código a olhar a coleção "users" que já existe no seu print
});

// O primeiro parâmetro 'User' deve bater com o que você importa no routes
module.exports = mongoose.model('User', userSchema);