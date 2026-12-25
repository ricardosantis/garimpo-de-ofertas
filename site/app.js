// Vitrine dos sete modelos, botões de copiar e entrada suave. Sem biblioteca de fora.
const MODELOS = {
  assinatura: {
    nome: 'App por assinatura',
    desc: 'A pessoa arrasta e vê o dia dela antes e depois. Pra app, ferramenta e IA.',
    quando: 'app, ferramenta, IA',
  },
  consulta: {
    nome: 'Consulta grátis primeiro',
    desc: 'A pessoa faz a conta do próprio prejuízo já na abertura. Pra dado, alerta e diagnóstico.',
    quando: 'dado, alerta, diagnóstico',
  },
  kit: {
    nome: 'Kit de arquivos',
    desc: 'As folhas grandes, uma por uma, pra passar com o dedo. Pra modelo, planilha e documento.',
    quando: 'modelo, planilha, documento, material pronto',
  },
  entrada: {
    nome: 'Entrada barata',
    desc: 'Página curta com a capa grande, o sumário e um preço. Pra e-book, guia e primeiro item.',
    quando: 'e-book, guia, primeira compra pequena',
  },
  depois: {
    nome: 'Oferta depois da compra',
    desc: 'Aparece pra quem acabou de pagar. Um sim, um não, sem enrolar.',
    quando: 'segunda oferta, logo após o pagamento',
  },
  quiz: {
    nome: 'Quiz com resultado',
    desc: 'Quatro toques e a oferta sai com as respostas da pessoa.',
    quando: 'produto que serve de jeitos diferentes',
  },
  historia: {
    nome: 'Página de história',
    desc: 'Começa na noite ruim, derruba três crenças e termina na manhã boa. Pra curso, método e público frio.',
    quando: 'curso, método, público desconfiado',
  },
};

const ORDEM = Object.keys(MODELOS);

function anotarNaURL(chave) {
  try {
    const url = new URL(location.href);
    url.searchParams.set('modelo', chave);
    history.replaceState(null, '', url);
  } catch {
    // file:// ou navegador sem history.replaceState: só não guarda na URL.
  }
}

function trocarModelo(botao) {
  const chave = botao.dataset.modelo;
  const m = MODELOS[chave];
  if (!m) return;
  const abas = [...document.querySelectorAll('[data-vitrine] [role="tab"]')];
  for (const b of abas) {
    const ativo = b === botao;
    b.setAttribute('aria-selected', String(ativo));
    b.tabIndex = ativo ? 0 : -1;
  }
  const painel = document.getElementById('painel-modelo');
  painel.setAttribute('aria-labelledby', botao.id);
  document.getElementById('modelo-img').src = `img/${chave}.jpg`;
  document.getElementById('modelo-img').alt = `Exemplo do modelo ${m.nome} no celular`;
  document.getElementById('modelo-conta').textContent = `${String(ORDEM.indexOf(chave) + 1).padStart(2, '0')} de 07`;
  document.getElementById('modelo-nome').textContent = m.nome;
  document.getElementById('modelo-desc').textContent = m.desc;
  document.getElementById('modelo-quando').innerHTML = `<b>Quando usar:</b> ${m.quando}.`;
  document.getElementById('modelo-link').href = `exemplos/${chave}.html`;
  anotarNaURL(chave);
}

function ligarAbas() {
  const abas = [...document.querySelectorAll('[data-vitrine] [role="tab"]')];
  for (const [i, b] of abas.entries()) {
    b.addEventListener('click', () => trocarModelo(b));
    b.addEventListener('keydown', (e) => {
      const passo = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
      if (!passo) return;
      e.preventDefault();
      const alvo = abas[(i + passo + abas.length) % abas.length];
      alvo.focus();
      trocarModelo(alvo);
    });
  }
}

function ligarCopiar() {
  for (const b of document.querySelectorAll('[data-copiar]')) {
    b.addEventListener('click', async () => {
      const texto = b.dataset.copiar;
      const original = b.textContent;
      try {
        await navigator.clipboard.writeText(texto);
        b.textContent = 'Copiado';
        b.classList.add('feito');
      } catch {
        b.textContent = 'Selecione e copie';
      }
      setTimeout(() => {
        b.textContent = original;
        b.classList.remove('feito');
      }, 1800);
    });
  }
}

function ligarEntrada() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const alvos = document.querySelectorAll('.passos li, .galeria figure, .abas-modelos, .painel-modelo, .nota-texto, .criterios li, .claude, .comecar-grade > *, .avisos article, .fim-cta .w');
  const obs = new IntersectionObserver((entradas) => {
    for (const e of entradas) {
      if (!e.isIntersecting) continue;
      e.target.classList.add('on');
      obs.unobserve(e.target);
    }
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  for (const el of alvos) {
    el.classList.add('ver');
    obs.observe(el);
  }
}

ligarAbas();
ligarCopiar();
ligarEntrada();

const inicial = new URLSearchParams(location.search).get('modelo');
if (inicial && MODELOS[inicial]) {
  const botao = document.querySelector(`[data-vitrine] [data-modelo="${inicial}"]`);
  if (botao) trocarModelo(botao);
}
