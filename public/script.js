const slides = document.querySelectorAll('.slide');
let current = 0;

document.querySelector('.next').addEventListener('click', () => {
    slides[current].classList.remove('active');
    current = (current + 1) % slides.length;
    slides[current].classList.add('active');
});

document.querySelector('.prev').addEventListener('click', () => {
    slides[current].classList.remove('active');
    current = (current - 1 + slides.length) % slides.length;
    slides[current].classList.add('active');
});

function esconderTudo() {
    let itens = document.getElementsByClassName("item");
    for (let i = 0; i < itens.length; i++) {
        itens[i].style.display = "none";
    }
}

function mostrarTodos() {
    let itens = document.getElementsByClassName("item");
    for (let i = 0; i < itens.length; i++) {
        itens[i].style.display = "block";
    }
}

function mostrarSobremesa() {
    esconderTudo();
    let sobremesas = document.getElementsByClassName("sobremesa");
    for (let i = 0; i < sobremesas.length; i++) {
        sobremesas[i].style.display = "block";
    }
}

function mostrarFrango() {
    esconderTudo();
    let frangos = document.getElementsByClassName("frango");
    for (let i = 0; i < frangos.length; i++) {
        frangos[i].style.display = "block";
    }
}

function mostrarAcompanhamento() {
    esconderTudo();
    let acompanhamentos = document.getElementsByClassName("acompanhamento");
    for (let i = 0; i < acompanhamentos.length; i++) {
        acompanhamentos[i].style.display = "block";
    }
}

function mostrarBebida() {
    esconderTudo();
    let bebidas = document.getElementsByClassName("bebida");
    for (let i = 0; i < bebidas.length; i++) {
        bebidas[i].style.display = "block";
    }
}

const form = document.querySelector('.contact-form form');

form.addEventListener('submit', function (e) {
    e.preventDefault();

    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const message = document.getElementById('message').value;

    if (name && email && message) {
        alert(`Obrigado, ${name}! Sua mensagem foi enviada com sucesso.`);
        form.reset();
    } else {
        alert('Por favor, preencha todos os campos antes de enviar.');
    }
});

function abrirModal(html) {
    const modal = document.getElementById("modal");
    modal.innerHTML = html;
    modal.classList.add("ativo");
}

function fecharModal() {
    const modal = document.getElementById("modal");
    modal.classList.remove("ativo");
    modal.innerHTML = "";
}

function modal() {
    const html = `
    <div class="login-container">
        <img src="https://upload.wikimedia.org/wikipedia/en/a/ae/Los_Pollos_Hermanos_logo.png">
        <h2>Login</h2>
        <form id="loginForm">
            <input type="email" id="loginEmail" placeholder="E-mail" required>
            <input type="password" id="loginSenha" placeholder="Senha" required>
            <button class="login-btn" type="submit">Entrar</button>
        </form>
        <a onclick="fecharModal()">Voltar ao site</a>
    </div>
    `;
    abrirModal(html);

    document.getElementById("loginForm").addEventListener("submit", async function (e) {
        e.preventDefault();

        const email = document.getElementById("loginEmail").value;
        const senha = document.getElementById("loginSenha").value;

        try {
            const res = await fetch("/api/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, senha })
            });

            const data = await res.json();

  if (data.sucesso) {
    localStorage.setItem("logado", "true");
    localStorage.setItem("usuario", JSON.stringify({ nome: data.nome, email }));
    fecharModal();
    atualizarHeader();

            } else {
                alert(data.erro);
            }
        } catch (err) {
            console.error(err);
            alert("Erro no servidor");
        }
    });
}

function modalCadastro() {
    const html = `
    <div class="login-container">
        <img src="https://upload.wikimedia.org/wikipedia/en/a/ae/Los_Pollos_Hermanos_logo.png">
        <h2>Cadastro</h2>
        <form id="cadastroForm">
            <input type="text" id="nome" placeholder="Nome completo" required>
            <input type="email" id="emailCadastro" placeholder="E-mail" required>
            <input type="password" id="senhaCadastro" placeholder="Senha" required>
            <input type="password" id="confirmarSenha" placeholder="Confirmar senha" required>
            <button class="login-btn" type="submit">Criar conta</button>
        </form>
        <a onclick="fecharModal()">Voltar ao site</a>
    </div>
    `;
    abrirModal(html);

    document.getElementById("cadastroForm").addEventListener("submit", async function (e) {
        e.preventDefault();

        const nome = document.getElementById("nome").value;
        const email = document.getElementById("emailCadastro").value;
        const senha = document.getElementById("senhaCadastro").value;
        const confirmar = document.getElementById("confirmarSenha").value;

        if (senha !== confirmar) {
            alert("As senhas não coincidem!");
            return;
        }

        try {
            const res = await fetch("/api/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    fullname: nome,
                    email: email,
                    password: senha,
                    confirmPassword: confirmar
                })
            });

            const data = await res.json();

            if (data.sucesso) {
                localStorage.setItem("logado", "true");
                localStorage.setItem("usuario", JSON.stringify({ nome, email }));
                fecharModal();
                atualizarHeader();
                alert("Cadastro realizado com sucesso!");
            } else {
                alert(data.erro);
            }
        } catch (err) {
            console.error(err);
            alert("Erro no servidor");
        }
    });
}

function atualizarHeader() {
    const logado = localStorage.getItem("logado");
    const usuario = JSON.parse(localStorage.getItem("usuario"));

    if (logado && usuario) {
        document.getElementById("btnLogin").style.display = "none";
        document.getElementById("btnRegister").style.display = "none";
        document.getElementById("userArea").style.display = "flex";
        document.getElementById("userName").innerText = `Olá, ${usuario.nome}`;
    }
}

function logout() {
    localStorage.removeItem("logado");
    localStorage.removeItem("usuario");
    location.reload();
}

window.onload = atualizarHeader;
