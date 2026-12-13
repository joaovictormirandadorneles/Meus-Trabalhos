const detalhe = document.getElementById("detalhe");
const usuarioSalvo = localStorage.getItem("usuarioCorrente");
const usuario = usuarioSalvo ? JSON.parse(usuarioSalvo) : null;

document.getElementById("btn-logout").addEventListener("click", function () {
    localStorage.removeItem("usuarioCorrente");
    window.location.href = "index.html";
});

async function iniciar() {
    const id = new URLSearchParams(window.location.search).get("id");
    const filmes = await buscar(`filmes?id=${id}`);
    const filme = filmes[0];

    if (!filme) {
        detalhe.innerHTML = `<div class="text-center my-5"><h1>Filme não encontrado</h1><a href="index.html" class="btn btn-aranha">Voltar</a></div>`;
        return;
    }

    const atores = await buscar(`atores?id=${filme.ator}`);
    const ator = atores[0];

    let fav = null;
    if (usuario) {
        const resFav = await fetch(`${API_URL}/favoritos?usuarioId=${usuario.id}&filmeId=${filme.id}`);
        const listaFav = await resFav.json();
        fav = listaFav[0];
    }

    const coracao = fav ? "♥ Favoritado" : "♡ Favoritar";
    const classeBtn = fav ? "btn-danger" : "btn-outline-danger";

    document.title = `${filme.titulo} | Spider Movies`;
    detalhe.innerHTML = `
    <div class="fundo-filme" style="background-image:url('${filme.capa}')"></div>
    <div class="row g-4 align-items-start">
        <div class="col-md-4 col-lg-3">
            <div class="poster-detalhe borda-${filme.cor}">
                <img src="${filme.capa}" alt="${filme.titulo}">
            </div>
        </div>
        <div class="col-md-8 col-lg-9">
            <div class="d-flex justify-content-between align-items-center mb-2">
                <span class="badge text-bg-danger">${filme.ano}</span>
                <button type="button" id="btn-favorito-detalhe" class="btn ${classeBtn} btn-sm">${coracao}</button>
            </div>
            <h1 class="titulo-filme">${filme.titulo}</h1>
            <p class="titulo-br fs-5">${filme.tituloBr}</p>
            <ul class="list-inline info-filme">
                <li class="list-inline-item"><strong>Peter Parker:</strong> ${ator ? ator.nome : "-"}</li>
                <li class="list-inline-item"><strong>Direção:</strong> ${filme.diretor || "-"}</li>
                <li class="list-inline-item"><strong>Bilheteria:</strong> US$ ${filme.bilheteria || 0} Mi</li>
            </ul>

            <h2 class="h4 mt-4 mb-3">Trailer</h2>
            <div class="player ratio ratio-16x9 borda-${filme.cor}" id="player">
                <button type="button" class="player-capa" id="btnPlay">
                    <img src="${miniaturaTrailer(filme)}" alt="">
                    <span class="poster-play grande">
                        <svg viewBox="0 0 24 24" width="46" height="46"><path fill="currentColor" d="M8 5v14l11-7z"/></svg>
                    </span>
                </button>
            </div>

            <h2 class="h4 mt-4 mb-2">Sinopse</h2>
            <p class="sinopse-detalhe">${filme.sinopse}</p>

            <a href="index.html#${filme.ator}" class="btn btn-outline-light mt-3">← Voltar para os filmes</a>
        </div>
    </div>`;

    document.getElementById("btnPlay").addEventListener("click", function () {
        document.getElementById("player").innerHTML = `<iframe src="${urlTrailer(filme)}" allowfullscreen></iframe>`;
    });

    document.getElementById("btn-favorito-detalhe").addEventListener("click", async function () {
        if (!usuario) {
            alert("Faça login para favoritar!");
            window.location.href = "login.html";
            return;
        }

        if (fav) {
            await fetch(`${API_URL}/favoritos/${fav.id}`, { method: "DELETE" });
        } else {
            await fetch(`${API_URL}/favoritos`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ usuarioId: usuario.id, filmeId: filme.id })
            });
        }

        iniciar();
    });
    
}

iniciar();