// Script principal para gerenciar localStorage e interações entre páginas
function read(key){ try{ return JSON.parse(localStorage.getItem(key) || "[]"); } catch(e){ return []; } }
function save(key, arr){ localStorage.setItem(key, JSON.stringify(arr)); }

// Filmes
document.addEventListener('DOMContentLoaded', ()=> {
  // populate lists on each page depending on elements presence
  const formFilme = document.getElementById('formFilme');
  if(formFilme){
    const listaFilmes = document.getElementById('listaFilmes');
    function renderFilmes(){
      listaFilmes.innerHTML = '';
      read('filmes').forEach((f,i)=>{
        const li = document.createElement('li');
        li.textContent = `${f.titulo} (${f.genero}) - ${f.classificacao} - ${f.duracao}min`;
        listaFilmes.appendChild(li);
      });
    }
    formFilme.addEventListener('submit', e=>{
      e.preventDefault();
      const fd = new FormData(formFilme);
      const filme = {
        titulo: fd.get('titulo'),
        descricao: fd.get('descricao'),
        genero: fd.get('genero'),
        classificacao: fd.get('classificacao'),
        duracao: fd.get('duracao'),
        estreia: fd.get('estreia')
      };
      const filmes = read('filmes');
      filmes.push(filme);
      save('filmes', filmes);
      renderFilmes();
      formFilme.reset();
      alert('Filme salvo!');
    });
    renderFilmes();
  }

  // Salas
  const formSala = document.getElementById('formSala');
  if(formSala){
    const listaSalas = document.getElementById('listaSalas');
    function renderSalas(){
      listaSalas.innerHTML = '';
      read('salas').forEach((s,i)=>{
        const li = document.createElement('li');
        li.textContent = `${s.nome} - ${s.capacidade} lugares - ${s.tipo}`;
        listaSalas.appendChild(li);
      });
    }
    formSala.addEventListener('submit', e=>{
      e.preventDefault();
      const fd = new FormData(formSala);
      const sala = { nome: fd.get('nome'), capacidade: fd.get('capacidade'), tipo: fd.get('tipo') };
      const salas = read('salas');
      salas.push(sala);
      save('salas', salas);
      renderSalas();
      formSala.reset();
      alert('Sala salva!');
    });
    renderSalas();
  }

  // Sessões
  const formSessao = document.getElementById('formSessao');
  if(formSessao){
    const listaSessoes = document.getElementById('listaSessoes');
    const selectFilme = document.getElementById('selectFilme');
    const selectSala = document.getElementById('selectSala');

    function populateSelects(){
      selectFilme.innerHTML = '';
      read('filmes').forEach((f,i)=> {
        const opt = document.createElement('option'); opt.value = i; opt.textContent = f.titulo;
        selectFilme.appendChild(opt);
      });
      selectSala.innerHTML = '';
      read('salas').forEach((s,i)=> {
        const opt = document.createElement('option'); opt.value = i; opt.textContent = s.nome;
        selectSala.appendChild(opt);
      });
    }

    function renderSessoes(){
      listaSessoes.innerHTML = '';
      read('sessoes').forEach((ss,i)=>{
        const f = read('filmes')[ss.filmeIndex] || {titulo:'(filme removido)'};
        const s = read('salas')[ss.salaIndex] || {nome:'(sala removida)'};
        const li = document.createElement('li');
        li.textContent = `${f.titulo} - ${s.nome} - ${ss.datetime} - R$ ${ss.preco}`;
        listaSessoes.appendChild(li);
      });
    }

    populateSelects();
    formSessao.addEventListener('submit', e=>{
      e.preventDefault();
      const fd = new FormData(formSessao);
      const sessao = {
        filmeIndex: Number(fd.get('filme')),
        salaIndex: Number(fd.get('sala')),
        datetime: fd.get('datetime'),
        preco: fd.get('preco'),
        idioma: fd.get('idioma'),
        formato: fd.get('formato')
      };
      const sessoes = read('sessoes');
      sessoes.push(sessao);
      save('sessoes', sessoes);
      renderSessoes();
      formSessao.reset();
      populateSelects();
      alert('Sessão salva!');
    });
    renderSessoes();
  }

  // Venda de ingressos
  const formVenda = document.getElementById('formVenda');
  if(formVenda){
    const selectSessaoVenda = document.getElementById('selectSessaoVenda');
    const listaIngressos = document.getElementById('listaIngressos');

    function populateSessaoVenda(){
      selectSessaoVenda.innerHTML = '';
      read('sessoes').forEach((ss,i)=>{
        const f = read('filmes')[ss.filmeIndex] || {titulo:'(filme removido)'};
        const s = read('salas')[ss.salaIndex] || {nome:'(sala removida)'};
        const opt = document.createElement('option');
        opt.value = i;
        opt.textContent = `${f.titulo} - ${s.nome} - ${ss.datetime} - R$${ss.preco}`;
        selectSessaoVenda.appendChild(opt);
      });
      // if a session was selected previously via sessoes page
      const sel = localStorage.getItem('selectedSessao');
      if(sel !== null){
        selectSessaoVenda.value = sel;
        localStorage.removeItem('selectedSessao');
      }
    }

    function renderIngressos(){
      listaIngressos.innerHTML = '';
      read('ingressos').forEach((ing,i)=>{
        const li = document.createElement('li');
        li.textContent = `${ing.cliente} - ${ing.sessaoInfo} - Assento: ${ing.assento} - ${ing.pagamento}`;
        listaIngressos.appendChild(li);
      });
    }

    populateSessaoVenda();
    renderIngressos();

    formVenda.addEventListener('submit', e=>{
      e.preventDefault();
      const fd = new FormData(formVenda);
      const idx = Number(fd.get('sessao'));
      const ss = read('sessoes')[idx];
      const f = read('filmes')[ss.filmeIndex] || {titulo:'(filme removido)'};
      const s = read('salas')[ss.salaIndex] || {nome:'(sala removida)'};
      const ingresso = {
        sessaoIndex: idx,
        sessaoInfo: `${f.titulo} - ${s.nome} - ${ss.datetime}`,
        cliente: fd.get('cliente'),
        cpf: fd.get('cpf'),
        assento: fd.get('assento'),
        pagamento: fd.get('pagamento')
      };
      const ingressos = read('ingressos');
      ingressos.push(ingresso);
      save('ingressos', ingressos);
      renderIngressos();
      formVenda.reset();
      alert('Venda confirmada!');
    });
  }

  // Listagem geral de sessões (página sessoes.html)
  const listaSessoesDisponiveis = document.getElementById('listaSessoesDisponiveis');
  if(listaSessoesDisponiveis){
    function renderDisponiveis(){
      listaSessoesDisponiveis.innerHTML = '';
      read('sessoes').forEach((ss,i)=>{
        const f = read('filmes')[ss.filmeIndex] || {titulo:'(filme removido)'};
        const s = read('salas')[ss.salaIndex] || {nome:'(sala removida)'};
        const li = document.createElement('li');
        li.innerHTML = `<strong>${f.titulo}</strong><br/>Sala: ${s.nome}<br/>Data/Hora: ${ss.datetime}<br/>Preço: R$ ${ss.preco}<br/>
                        <button data-index="${i}" class="btnComprar">Comprar Ingresso</button>`;
        listaSessoesDisponiveis.appendChild(li);
      });
      document.querySelectorAll('.btnComprar').forEach(btn=>{
        btn.addEventListener('click', ()=>{
          const idx = btn.getAttribute('data-index');
          localStorage.setItem('selectedSessao', idx);
          window.location.href = 'venda-ingressos.html';
        });
      });
    }
    renderDisponiveis();
  }

});
