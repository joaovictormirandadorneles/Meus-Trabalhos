const URL_API = "http://localhost:3000/usuarios";
const modalCadastro = new bootstrap.Modal(document.getElementById("loginModal"));

// Fazer Login
document.getElementById("login-form").addEventListener("submit", async function (event) {
    event.preventDefault();

    const login = document.getElementById("username").value;
    const senha = document.getElementById("password").value;

    const resposta = await fetch(`${URL_API}?login=${login}&senha=${senha}`);
    const usuarios = await resposta.json();

    if (usuarios.length > 0) {
        localStorage.setItem("usuarioCorrente", JSON.stringify(usuarios[0]));
        window.location.href = "index.html";
    } else {
        alert("Usuário ou senha incorretos");
    }
});

// Cadastrar Novo Usuário
document.getElementById("cadastro-form").addEventListener("submit", async function (event) {
    event.preventDefault();

    const login = document.getElementById("txt_login").value;
    const nome = document.getElementById("txt_nome").value;
    const email = document.getElementById("txt_email").value;
    const senha = document.getElementById("txt_senha").value;
    const senha2 = document.getElementById("txt_senha2").value;

    if (senha !== senha2) {
        alert("As senhas informadas não conferem.");
        return;
    }

    await fetch(URL_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            login: login,
            nome: nome,
            email: email,
            senha: senha,
            admin: false
        })
    });

    alert("Usuário salvo com sucesso!");
    document.getElementById("cadastro-form").reset();
    modalCadastro.hide();
});