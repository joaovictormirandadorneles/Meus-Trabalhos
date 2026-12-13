const URL_API = "http://localhost:3000";

let listaFilmes = [];
let listaAtores = [];
let listaFavoritos = [];

const usuarioSalvo = localStorage.getItem("usuarioCorrente");
const usuario = usuarioSalvo ? JSON.parse(usuarioSalvo) : null;

// Controla os botões do menu
if (usuario) {
    document.getElementById("link-login").style.display = "none";
    document.getElementById("btn-logout").style.display = "inline-block";
    document.getElementById("link-favoritos").style.display = "inline-block";

    if (usuario.admin === true) {
        document.getElementById("link-cadastro").style.display = "inline-block";
    }
}

// Botão de Logout (Sair)
document.getElementById("btn-logout").addEventListener("click", function () {
    localStorage.removeItem("usuarioCorrente");
    window.location.href = "index.html";
});

// Carrega os dados do db.json
async function iniciar() {
    const resAtores = await fetch(`${URL_API}/atores`);
    listaAtores = await resAtores.json();

    const resFilmes = await fetch(`${URL_API}/filmes`);
    listaFilmes = await resFilmes.json();

    if (usuario) {
        const resFav = await fetch(`${URL_API}/favoritos?usuarioId=${usuario.id}`);
        listaFavoritos = await resFav.json();
    }

    montarCarrossel();
    montarFilmes(listaFilmes);
}

// Carrossel de destaques
function montarCarrossel() {
    const carrossel = document.getElementById("carrossel-itens");
    carrossel.innerHTML = "";

    const destaques = listaFilmes.filter(f => f.destaque === true);

    destaques.forEach((filme, index) => {
        const ativo = index === 0 ? "active" : "";
        carrossel.innerHTML += `
            <div class="carousel-item ${ativo}">
                <a href="Filme.html?id=${filme.id}" class="text-decoration-none text-white">
                    <div class="card card-filme p-3">
                        <div class="row align-items-center">
                            <div class="col-md-4 text-center">
                                <img src="${filme.capa}" class="img-fluid rounded" style="max-height: 320px;" alt="${filme.titulo}">
                            </div>
                            <div class="col-md-8 mt-3 mt-md-0">
                                <span class="badge bg-danger mb-2">${filme.ano} · Destaque</span>
                                <h3>${filme.titulo}</h3>
                                <p class="titulo-br">${filme.tituloBr}</p>
                                <p>${filme.sinopse}</p>
                                <span class="btn btn-aranha btn-sm">Ver detalhes</span>
                            </div>
                        </div>
                    </div>
                </a>
            </div>
        `;
    });
}

// Cards dos filmes
function montarFilmes(filmes) {
    const conteudo = document.getElementById("conteudo");
    const navAtores = document.getElementById("nav-atores");

    conteudo.innerHTML = "";
    navAtores.innerHTML = "";

    listaAtores.forEach(ator => {
        navAtores.innerHTML += `<li class="nav-item"><a class="nav-link" href="#${ator.id}">${ator.nome}</a></li>`;

        const filmesDoAtor = filmes.filter(f => f.ator === ator.id);

        if (filmesDoAtor.length > 0) {
            let cards = "";

            filmesDoAtor.forEach(filme => {
                const fav = listaFavoritos.find(item => item.filmeId === filme.id);
                const coracao = fav ? "♥" : "♡";
                const classeBtn = fav ? "btn-danger" : "btn-outline-danger";

                cards += `
                <div class="col">
                    <article class="card card-filme h-100 borda-${filme.cor}">
                        <button type="button" class="poster" onclick="abrirTrailer('${filme.youtubeId}', '${filme.titulo}', ${filme.inicio || 0})">
                            <img src="${filme.capa}" alt="Pôster de ${filme.titulo}">
                            <span class="poster-play">
                                <svg viewBox="0 0 24 24" width="34" height="34"><path fill="currentColor" d="M8 5v14l11-7z"/></svg>
                            </span>
                            <span class="poster-ano">${filme.ano}</span>
                        </button>
                        <div class="card-body d-flex flex-column">
                            <div class="d-flex justify-content-between align-items-start gap-2 mb-1">
                                <h3 class="card-title h6 mb-0">${filme.titulo}</h3>
                                <button type="button" class="btn ${classeBtn} btn-sm" onclick="favoritar('${filme.id}')">${coracao}</button>
                            </div>
                            <p class="titulo-br mb-2">${filme.tituloBr}</p>
                            <p class="sinopse flex-grow-1">${filme.sinopse}</p>
                            <div class="d-flex flex-wrap gap-2 mt-2">
                                <button type="button" class="btn btn-aranha btn-sm flex-grow-1" onclick="abrirTrailer('${filme.youtubeId}', '${filme.titulo}', ${filme.inicio || 0})">
                                    ▶ Trailer
                                </button>
                                <a class="btn btn-outline-light btn-sm" href="Filme.html?id=${filme.id}">Detalhes</a>
                            </div>
                        </div>
                    </article>
                </div>`;
            });

            conteudo.innerHTML += `
                <section class="secao-ator" id="${ator.id}">
                    <h2 class="subtitulo"><span>${ator.nome}</span> Spider-Man Movies</h2>
                    <div class="row row-cols-2 row-cols-md-3 row-cols-xl-4 g-3 g-md-4">
                        ${cards}
                    </div>
                </section>
            `;
        }
    });
}

// Marca ou desmarca favorito
async function favoritar(filmeId) {
    if (!usuario) {
        alert("Faça login para favoritar!");
        window.location.href = "login.html";
        return;
    }

    const fav = listaFavoritos.find(item => item.filmeId === filmeId);

    if (fav) {
        await fetch(`${URL_API}/favoritos/${fav.id}`, { method: "DELETE" });
    } else {
        await fetch(`${URL_API}/favoritos`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ usuarioId: usuario.id, filmeId: filmeId })
        });
    }

    const resFav = await fetch(`${URL_API}/favoritos?usuarioId=${usuario.id}`);
    listaFavoritos = await resFav.json();
    montarFilmes(listaFilmes);
}

// Pesquisa em tempo real
document.getElementById("campo-pesquisa").addEventListener("input", function () {
    const busca = this.value.toLowerCase().trim();

    if (busca === "") {
        montarFilmes(listaFilmes);
        return;
    }

    const filtrados = listaFilmes.filter(f =>
        f.titulo.toLowerCase().includes(busca) ||
        f.tituloBr.toLowerCase().includes(busca) ||
        f.sinopse.toLowerCase().includes(busca)
    );

    montarFilmes(filtrados);
});

// Trailer 
const modalTrailer = new bootstrap.Modal(document.getElementById("modalTrailer"));

function abrirTrailer(youtubeId, titulo, inicio) {
    document.getElementById("modalTrailerTitulo").textContent = titulo;
    document.getElementById("modalTrailerPlayer").innerHTML = `
        <iframe src="https://www.youtube.com/embed/${youtubeId}?autoplay=1&start=${inicio}" allowfullscreen></iframe>`;
    modalTrailer.show();
}

document.getElementById("modalTrailer").addEventListener("hidden.bs.modal", function () {
    document.getElementById("modalTrailerPlayer").innerHTML = "";
});

// Gráficos 
let chartBarra = null;
let chartPizza = null;

document.getElementById("modalGraficos").addEventListener("shown.bs.modal", function () {
    const nomes = listaAtores.map(a => a.nome);
    const faturamentos = listaAtores.map(ator => {
        let soma = 0;
        listaFilmes.forEach(f => {
            if (f.ator === ator.id) soma += Number(f.bilheteria || 0);
        });
        return soma;
    });

    const cores = ["rgba(226, 35, 47, 0.85)", "rgba(47, 107, 255, 0.85)", "rgba(255, 193, 7, 0.85)"];

    if (chartBarra) chartBarra.destroy();
    if (chartPizza) chartPizza.destroy();

    chartBarra = new Chart(document.getElementById("graficoBarraModal"), {
        type: "bar",
        data: {
            labels: nomes,
            datasets: [{ label: "Faturamento (US$ Mi)", data: faturamentos, backgroundColor: cores }]
        },
        options: { plugins: { legend: { display: false } } }
    });

    chartPizza = new Chart(document.getElementById("graficoPizzaModal"), {
        type: "pie",
        data: {
            labels: nomes,
            datasets: [{ data: faturamentos, backgroundColor: cores }]
        }
    });
});

iniciar();