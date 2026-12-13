const URL_API = "http://localhost:3000/filmes";
//O Rommel(professor) deixou fazer em localStorage 
const usuarioSalvo = localStorage.getItem("usuarioCorrente");
const usuario = usuarioSalvo ? JSON.parse(usuarioSalvo) : null;

if (!usuario || usuario.admin !== true) {
    alert("Acesso restrito apenas para administradores!");
    window.location.href = "index.html";
}

document.getElementById("btn-logout").addEventListener("click", function () {
    localStorage.removeItem("usuarioCorrente");
    window.location.href = "index.html";
});

function pegarDadosFormulario() {
    return {
        id: document.getElementById("campo-id").value,
        titulo: document.getElementById("campo-titulo").value,
        tituloBr: document.getElementById("campo-tituloBr").value,
        ano: Number(document.getElementById("campo-ano").value),
        ator: document.getElementById("campo-ator").value,
        diretor: document.getElementById("campo-diretor").value,
        bilheteria: Number(document.getElementById("campo-bilheteria").value),
        cor: document.getElementById("campo-cor").value,
        capa: document.getElementById("campo-capa").value,
        youtubeId: document.getElementById("campo-youtubeId").value,
        inicio: 0,
        destaque: document.getElementById("campo-destaque").checked,
        sinopse: document.getElementById("campo-sinopse").value
    };
}

// Listar os filmes na tabela
async function listarTabela() {
    const res = await fetch(URL_API);
    const filmes = await res.json();

    const tbody = document.getElementById("tabela-filmes");
    tbody.innerHTML = "";

    filmes.forEach(filme => {
        const tr = document.createElement("tr");
        tr.style.cursor = "pointer";
        tr.innerHTML = `
            <td>${filme.id}</td>
            <td>${filme.titulo}</td>
            <td>${filme.ano}</td>
            <td>${filme.ator}</td>
            <td>${filme.destaque ? "Sim" : "Não"}</td>
        `;

        // Preenche o formulário
        tr.addEventListener("click", function () {
            document.getElementById("campo-id").value = filme.id;
            document.getElementById("campo-titulo").value = filme.titulo;
            document.getElementById("campo-tituloBr").value = filme.tituloBr;
            document.getElementById("campo-ano").value = filme.ano;
            document.getElementById("campo-ator").value = filme.ator;
            document.getElementById("campo-diretor").value = filme.diretor;
            document.getElementById("campo-bilheteria").value = filme.bilheteria || 0;
            document.getElementById("campo-cor").value = filme.cor;
            document.getElementById("campo-capa").value = filme.capa;
            document.getElementById("campo-youtubeId").value = filme.youtubeId;
            document.getElementById("campo-destaque").checked = filme.destaque === true;
            document.getElementById("campo-sinopse").value = filme.sinopse;
        });

        tbody.appendChild(tr);
    });
}

// Inserir 
document.getElementById("btn-inserir").addEventListener("click", async function () {
    const novoFilme = pegarDadosFormulario();
    await fetch(URL_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(novoFilme)
    });
    alert("Filme inserido com sucesso!");
    document.getElementById("form-filme").reset();
    listarTabela();
});

// Alterar 
document.getElementById("btn-alterar").addEventListener("click", async function () {
    const filme = pegarDadosFormulario();
    await fetch(`${URL_API}/${filme.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(filme)
    });
    alert("Filme alterado com sucesso!");
    listarTabela();
});

// Excluir 
document.getElementById("btn-excluir").addEventListener("click", async function () {
    const id = document.getElementById("campo-id").value;
    await fetch(`${URL_API}/${id}`, {
        method: "DELETE"
    });
    alert("Filme excluído com sucesso!");
    document.getElementById("form-filme").reset();
    listarTabela();
});

listarTabela();