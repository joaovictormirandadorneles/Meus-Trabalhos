async function carregarEstatisticas() {
    const loading = document.getElementById('loading');
    const area = document.getElementById('charts-area');

    try {
        const [atores, filmes] = await Promise.all([
            buscar('atores'),
            buscar('filmes')
        ]);

        loading.style.display = 'none';
        area.style.display = 'block';

        // Gráfico de Barras p/ bilheteria
        const titulos = filmes.map(f => f.tituloBr || f.titulo);
        const bilheterias = filmes.map(f => f.bilheteria || 0);

        new Chart(document.getElementById('graficoFilmes'), {
            type: 'bar',
            data: {
                labels: titulos,
                datasets: [{
                    label: 'Bilheteria (US$ Mi)',
                    data: bilheterias,
                    backgroundColor: '#e2232f',
                    borderColor: '#ffffff',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                scales: {
                    x: { ticks: { color: '#aab1c3' } },
                    y: { ticks: { color: '#aab1c3' }, beginAtZero: true }
                },
                plugins: {
                    legend: { labels: { color: '#ffffff' } }
                }
            }
        });

        // Gráfico de Pizza p/faturamento por autor
        const nomesAtores = atores.map(a => a.nome);
        const faturamentoPorAtor = atores.map(ator => {
            return filmes
                .filter(f => f.ator === ator.id)
                .reduce((acc, f) => acc + (f.bilheteria || 0), 0);
        });

        new Chart(document.getElementById('graficoAtores'), {
            type: 'pie',
            data: {
                labels: nomesAtores,
                datasets: [{
                    data: faturamentoPorAtor,
                    backgroundColor: ['#e2232f', '#2f6bff', '#ffc107'],
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: { color: '#ffffff' }
                    }
                }
            }
        });

    } catch (erro) {
        console.error(erro);
        loading.innerHTML = mensagemErroServidor();
    }
}

carregarEstatisticas();