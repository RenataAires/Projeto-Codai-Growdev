const myModal  = new bootstrap.Modal("#transaction-modal");
const session = localStorage.getItem("session");

Chart.register(ChartDataLabels);


let logged = sessionStorage.getItem("logged");
let data = {
    transactions: []
};

checkLogged();

document.getElementById("button-logout").addEventListener("click", logout);

function checkLogged() {
    if(session) {
        sessionStorage.setItem("logged", session);
        logged = session;       
        
    }

    if(!logged) {
        window.location.href = "index.html";
        return;
    }    

    const dataUser = localStorage.getItem(logged);
    if(dataUser) {
        data = JSON.parse(dataUser);
    }

    getTransactions();

}

function logout() {
    sessionStorage.removeItem("logged");
    localStorage.removeItem("session");

    window.location.href = "index.html";

}

 // Adicionar lançamento

function validateForm() {
    const valueInput = document.getElementById("value-input");
    const descriptionInput = document.getElementById("description-input");
    const dateInput = document.getElementById("date-input");
    const typeInput = document.querySelector('input[name="type-input]:checked');

    const value = parseFloat(valueInput.value);
    const description = descriptionInput.value.trim();
    const date = dateInput.value;

    if (isNaN(value) || value <= 0) {
        alert("Por favor, insira um valor válido maior que zero.");
        valueInput.focus();
        return false;
    }

    if (!description) {
        alert("Por favor, insira uma descrição.");
        descriptionInput.focus();
        return false;
    }

    if (!date) {
        alert("Por favor, selecione uma data.");
        dateInput.focus();
        return false;
    }

    if (!typeInput) {
        alert("POr favor, selecione o tipo de lançamento.");
        return false;
    }

    return true;
} 

 document.getElementById("transaction-form").addEventListener("submit", function(e) {
    e.preventDefault();

    if (!validateForm()) return;

    const value = parseFloat(document.getElementById("value-input").value);
    const description = document.getElementById("description-input").value.trim();
    const date = document.getElementById("date-input").value;
    const type = document.querySelector('input[name="type-input"]:checked').value;

    data.transactions.unshift({
        value: value, type: type, description: description, date: date
    });

    saveData(data);
    e.target.reset();
    myModal.hide();

    getTransactions();

    alert("Lançamento adicionado com sucesso!");
});



function getTransactions() {
    const transactions = data.transactions;
    let transactionsHtml = "";

    if(transactions.length) {
        transactions.forEach((item) => {
            const type = item.type === "1" ? "Entrada" : "Saída";
            const value = !isNaN(parseFloat(item.value)) ? parseFloat(item.value).toFixed(2) : "Valor inválido";

            transactionsHtml += `
                <tr>
                    <td>${item.date}</td>
                    <td>R$ ${value}</td>
                    <td>${type}</td>
                    <td>${item.description}</td>
                </tr>
            `;
        });
    } else {
        transactionsHtml = `
            <tr>
                <td colspan="4" class="text-center">Nenhum lançamento encontrado.</td>
            </tr>
        `;
    }

    document.getElementById("transactions-list").innerHTML = transactionsHtml;

    renderMonthlyChart();
}

function renderMonthlyChart() {
    const transactions = data.transactions;

    const monthlyData = {};

    transactions.forEach((item) => {
        const date = new Date(item.date);
        const month = date.toLocaleString("pt-BR", { month: "short", year: "numeric" });
        const value = parseFloat(item.value);
        const type = item.type;

        if (!monthlyData[month]) {
            monthlyData[month] = { entradas: 0, saidas: 0 };
        }

        if (type === "1") {
            monthlyData[month].entradas += value;
        } else if (type === "2") {
            monthlyData[month].saidas += value;
        }
    });

    const labels = Object.keys(monthlyData);
    const entradas = labels.map((m) => monthlyData[m].entradas);
    const saidas = labels.map((m) => monthlyData[m].saidas);

    const ctx = document.getElementById("monthly-chart").getContext("2d");

    new Chart(ctx, {
        type: "bar",
        plugins: [ChartDataLabels],
        data: {
            labels: labels,
            datasets: [
                {
                    label: "Entradas",
                    data: entradas,
                    backgroundColor: "#6495ED"
                },
                {
                    label: "Saídas",
                    data: saidas,
                    backgroundColor: "#E0FFFF"
                }
            ]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: "bottom"
                },
                title: {
                    display: true,
                    text: "Movimentação por mês"
                }
            },
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}


function saveData(data) {
    localStorage.setItem(logged, JSON.stringify(data));
}

function renderChart() {
    const transactions = data.transactions;

    let entradas = 0;
    let saidas = 0;

    transactions.forEach((item) => {
        const valor = parseFloat(item.value);
        if (item.type === "1") {
            entradas += valor;
        } else if (item.type === "2") {
            saidas += valor;
        }
    });
}
