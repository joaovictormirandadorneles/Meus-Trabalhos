const URL_API = "http://localhost:3000";
const usuarioSalvo = localStorage.getItem("usuarioCorrente");
const usuario = usuarioSalvo ? JSON.parse(usuarioSalvo) : null;

if (!usuario) {
    alert("Você precisa estar logado!");
    window.location.href = "login.html";
}
document.getElementById("btn-logout").addEventListener("click", function () {
    localStorage.removeItem("usuarioCorrente");
    window.location.href = "index.html";
});

async function carregarFavoritos() {
    const resFav = await fetch(`${URL_API}/favoritos?usuarioId=${usuario.id}`);
    const favoritos = await resFav.json();

    const resFilmes = await fetch(`${URL_API}/filmes`);
    const filmes = await resFilmes.json();

    const container = document.getElementById("lista-favoritos");
    container.innerHTML = "";

    if (favoritos.length === 0) {
        container.innerHTML = `<p class="text-secondary">Você ainda não favoritou nenhum filme.</p>`;
        return;
    }

    favoritos.forEach(fav => {
        const filme = filmes.find(f => f.id === fav.filmeId);
        if (filme) {
            container.innerHTML += `
                <div class="col">
                    <article class="card card-filme h-100 borda-${filme.cor}">
                        <a href="Filme.html?id=${filme.id}" class="poster">
                            <img src="${filme.capa}" alt="${filme.titulo}">
                            <span class="poster-ano">${filme.ano}</span>
                        </a>
                        <div class="card-body d-flex flex-column">
                            <h3 class="card-title h6 mb-1">${filme.titulo}</h3>
                            <p class="titulo-br mb-2">${filme.tituloBr}</p>
                            <div class="d-flex gap-2 mt-auto">
                                <a class="btn btn-outline-light btn-sm flex-grow-1" href="Filme.html?id=${filme.id}">Detalhes</a>
                                <button type="button" class="btn btn-danger btn-sm" onclick="removerFavorito('${fav.id}')">♥ Remover</button>
                            </div>
                        </div>
                    </article>
                </div>
            `;
        }
    });
}

async function removerFavorito(favId) {
    await fetch(`${URL_API}/favoritos/${favId}`, { method: "DELETE" });
    carregarFavoritos();
}

carregarFavoritos();