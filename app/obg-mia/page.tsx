import type { Metadata } from "next";
import Script from "next/script";
import { RodapeInstitucional } from "@/components/rodape-institucional";
import { VturbCheckoutUtm } from "@/components/vturb-checkout-utm";
import { greennOneClickScript } from "@/lib/greenn-upsell";

export const metadata: Metadata = {
  title: "Processando sua compra | MIA | Michelly Silveira",
  robots: "noindex, nofollow",
};

// UPSELL DA MIA ("Minha Paciente") — cópia do layout da /obg-mmf (2026-12-01).
// É pra cá que a Greenn manda quem acabou de comprar a MIA (html_page_url do
// upsell 8072).
//
// ─── Integração Greenn: upsell NOVO (link one-click) ────────────────────────
// Diferente da /obg-mmf, aqui não há upsell.js nem botão data-greenn-upsell.
// O botão é um link pra página one-click da Greenn, que confirma a compra em um
// clique. Ver greennOneClickScript em lib/greenn-upsell.ts.
// Consultado na API (apipay.greenn.com.br/api/upsell/8072/metas) em 2026-12-01:
//   8072 = "Minha Paciente" → produto 209366, oferta 8K8o9T (R$ 769, até 12x
//          com juros).
const GREENN_ONE_CLICK_URL = "https://payfast.greenn.com.br/one-click/8072";

// Sem botão de recusa por enquanto: ele serve pra levar ao downsell, que ainda
// não está rodando (02/12/2026). Quando existir, volta como a[data-mff-decline]
// (o greennOneClickScript já repassa token/s_id/ch_id pra ele).

// Checkout normal (cartão, até 12x) da mesma oferta, pra quem comprou a MIA no
// Pix e quer parcelar o Minha Paciente.
const PIX_RECOVERY_CHECKOUT_URL = "https://payfast.greenn.com.br/209366/offer/8K8o9T?ch_id=144651";

// Player Vturb — VSL do upsell da MIA ("Minha Paciente"), 3:4.
const VTURB_PLAYER_ID = "vid-6b0f23cb3303958fa413291c";
const VTURB_PLAYER_SRC =
  "https://scripts.converteai.net/9209a5ac-0a42-43b5-9c1f-7d310e9d3d33/players/6b0f23cb3303958fa413291c/v4/player.js";

// Tudo abaixo do vídeo só aparece aos 09:05 de vídeo assistido: ela fala o
// preço (R$ 779) entre 09:00 e 09:04 e diz "clica no botão que apareceu aqui
// embaixo" aos 09:38. Tempos da transcrição da VSL publicada (01/12/2026).
const REVEAL_AT_SECONDS = 545;
// Contagem regressiva da faixa do topo — roda desde o carregamento da página
// 20:00 porque a VSL tem 15:14 e as dúvidas vão até 14:30 — com 15:00 o tempo
// zerava antes de ela terminar de falar.
const COUNTDOWN_SECONDS = 1200;

// Preço da oferta: R$ 769 (conferido na API do checkout em 2026-12-01; era
// R$ 779, que é o valor que ela fala na VSL). Parcela pela fórmula do checkout
// da Greenn (juros compostos de 3,39% a.m., a mesma taxa que dá 12x de R$ 51,10
// no MMF de R$ 497): 769 → 12x de R$ 79,06. Bate com o "79 reais por mês" do vídeo.
const PRECO_PARCELA = "R$ 79,06";
const PRECO_AVISTA = "R$ 769";
// Preço "De:" riscado acima do parcelado — a conta que ela faz no vídeo (08:42).
const PRECO_ANCORA: string | null = "R$ 5.400";

// ─── Comparativo de planos (é o bloco de oferta) ────────────────────────────
// Esquerda: o que a MIA entrega, como a Michelly resume na VSL (00:25).
const MIA_TEM = [
  "Diagnóstico do seu caso",
  "Plano conferido por uma nutricionista da minha equipe",
  "O que comer em cada refeição",
  "Suplementação personalizada",
  "Check-in todo sábado, com ajuste do plano quando precisar",
  "Suporte da minha equipe",
];
// O que só entra com o Minha Paciente (aparece riscado no cartão da MIA).
const MIA_NAO_TEM = [
  "Encontros ao vivo com a Michelly",
  "Michelly olhando o seu caso",
  "Prioridade no atendimento",
];
// Direita: as entregas extras, na ordem do resumo da VSL (10:04) + pós-caneta
// (05:33 e 10:56). [destaque em negrito, complemento].
const MINHA_PACIENTE_MAIS: Array<[string, string]> = [
  ["6 Salas de Consulta ao vivo comigo,", " uma a cada dois meses, durante 1 ano"],
  ["Sua pergunta respondida por mim,", " com o seu histórico da MIA aberto na minha tela"],
  ["Estratégia afinada para o seu caso", " a cada Sala, como eu faço no consultório"],
  ["Plano otimizado na mesma semana,", " com o que a gente combinou"],
  ["Prioridade com a equipe:", " sua mensagem passa na frente"],
  ["Todas as Salas gravadas", " para rever quantas vezes quiser, por 1 ano"],
  ["Acompanhamento até depois da caneta,", " na fase em que o peso mais costuma voltar"],
];

// Verde de CTA (#16A34A, hover #15803D): verde saturado e escuro o bastante pra
// texto branco passar em AA em fonte grande. É o verde "de ação" clássico dos
// testes de botão, e aqui é o único elemento verde-vivo da tela. Formato
// pílula, como na referência.
const BTN_PRIMARY_CLASS =
  "inline-flex w-full sm:w-auto items-center justify-center rounded-full border-0 cursor-pointer font-sans font-bold tracking-wide uppercase transition-all duration-200 ease-out hover:translate-y-[-2px] focus-visible:outline-2 focus-visible:outline-offset-4 bg-[#16A34A] hover:bg-[#15803D] text-white px-8 md:px-12 py-4 md:py-5 text-[16px] md:text-[18px] leading-tight shadow-[0_10px_30px_rgba(22,163,74,0.35)] hover:shadow-[0_14px_38px_rgba(22,163,74,0.45)] focus-visible:outline-[#16A34A]";

// ─── Ícones ─────────────────────────────────────────────────────────────────
function IconCheck({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

function IconX({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

export default function ObgMiaPage() {
  return (
    <main className="obg-c bg-white text-texto min-h-screen flex flex-col">
      {/* ── FAIXA VERMELHA (sticky): aviso + contagem regressiva desde o load ── */}
      <header className="sticky top-0 z-30 bg-[#E53E2A] text-white">
        <div className="max-w-[960px] mx-auto px-4 md:px-8 py-2.5 md:py-3 flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-10 font-sans">
          <p className="font-black uppercase tracking-wide text-[13px] md:text-[17px] leading-tight [text-align:center]">
            <span aria-hidden="true">⚠️</span> Importante: essa página sairá do ar em
          </p>
          <div className="flex flex-col items-center leading-none">
            <span
              id="obg-c-countdown"
              className="font-black tabular-nums text-[26px] md:text-[32px] leading-none"
            >
              20:00
            </span>
            <span className="text-[10px] md:text-[12px] mt-0.5 opacity-90">Minutos e Segundos</span>
          </div>
        </div>
      </header>

      <section className="flex-1 px-4 sm:px-6 py-6 md:py-10">
        <div className="max-w-[760px] mx-auto flex flex-col items-center gap-5 md:gap-7">
          {/* ── HEADLINE ── */}
          <h1 className="animate-fade-up [text-align:center] font-sans font-extrabold text-[24px] md:text-[38px] leading-[1.15] tracking-[-0.01em] text-[#1B1B1B]">
            Não feche essa página: sua compra da MIA está sendo processada…
          </h1>

          {/* ── PASSOS (3 caixas) ── */}
          <ol className="animate-fade-up animate-delay-100 w-full grid grid-cols-3 border-2 border-[#3A3A3A] divide-x-2 divide-[#3A3A3A] font-sans">
            <li className="bg-[#EBEBEB] px-2 md:px-4 py-3 md:py-5 [text-align:center] text-[12px] md:text-[18px] leading-[1.25]">
              <span className="block font-bold">
                <span aria-hidden="true">✅</span> Passo 1:
              </span>
              <span className="block">MIA garantida</span>
            </li>
            <li className="bg-[#EAFFEA] px-2 md:px-4 py-3 md:py-5 [text-align:center] text-[12px] md:text-[18px] leading-[1.25]">
              <span className="block font-bold">
                <span aria-hidden="true">✅</span> Passo 2:
              </span>
              <span className="block">Antes de sair, aperte o play</span>
            </li>
            <li className="bg-[#EBEBEB] px-2 md:px-4 py-3 md:py-5 [text-align:center] text-[12px] md:text-[18px] leading-[1.25]">
              <span className="block font-bold">
                <span aria-hidden="true">⚙️</span> Passo 3:
              </span>
              <span className="block">Acesso liberado!</span>
            </li>
          </ol>

          {/* ── VÍDEO (3:4, sem moldura) ──
              O player.js da Vturb limita o próprio player a 400px em telas acima de
              450px (vídeo vertical). A moldura acompanha esse limite e não tem fundo
              preto, senão sobra uma faixa preta dos lados do vídeo. */}
          <div className="animate-fade-up animate-delay-200 w-full min-[451px]:max-w-[400px] mx-auto overflow-hidden">
            {/* @ts-expect-error — custom element do Vturb */}
            <vturb-smartplayer
              id={VTURB_PLAYER_ID}
              style={{ display: "block", margin: "0 auto", width: "100%" }}
            >
              <div
                className="vturb-player-placeholder"
                style={{
                  position: "relative",
                  width: "100%",
                  padding: "133.33333333333331% 0 0",
                  zIndex: 0,
                  backgroundColor: "black",
                }}
              />
              {/* @ts-expect-error — custom element do Vturb */}
            </vturb-smartplayer>
          </div>

          {/* ── BLOCO COM DELAY (09:05): oferta + Pix ── */}
          <div
            id="obg-c-offer"
            data-revealed="false"
            aria-live="polite"
            className="group w-full"
          >
            <div className="hidden group-data-[revealed=true]:flex flex-col items-center gap-6 md:gap-8 animate-fade-up">
              {/* Comparativo de planos = bloco de oferta */}
              <div className="w-full flex flex-col items-center gap-5 md:gap-7 font-sans">
                <div className="flex flex-col items-center gap-3 [text-align:center]">
                  <h2 className="font-extrabold text-[23px] md:text-[32px] leading-[1.18] tracking-[-0.01em] text-[#1B1B1B] max-w-[640px]">
                    Se você quer levar o seu tratamento ainda mais a sério e firmar o seu
                    resultado na rocha, o <span className="font-extrabold text-[#3D8B93] whitespace-nowrap">Minha Paciente</span> é para você.
                  </h2>
                  <p className="text-[15px] md:text-[17px] leading-[1.5] text-[#3A3A3A] max-w-[600px]">
                    É um ano inteiro comigo, de perto: eu, <strong className="font-bold text-[#1B1B1B]">pessoalmente</strong>, conheço a sua rotina,
                    olho o seu histórico e afino a estratégia para o seu corpo, para você
                    emagrecer com a caneta e continuar magra depois dela.
                  </p>
                </div>

                <div className="w-full grid grid-cols-1 md:grid-cols-[0.82fr_1.18fr] gap-5 md:gap-4 items-start">
                  {/* Plano 1: MIA (já comprada). Vem primeiro também no celular. */}
                  <div className="md:mt-8 rounded-xl bg-[#F5F5F4] border border-[#E2E2E0] px-5 md:px-6 py-6 md:py-7 flex flex-col gap-4">
                    <div className="flex flex-col gap-2">
                      <span className="self-start inline-flex items-center gap-1.5 rounded-full bg-white border border-[#D6D6D3] px-3 py-1 text-[11px] md:text-[12px] font-bold uppercase tracking-wide text-[#3A3A3A]">
                        <IconCheck className="w-3 h-3 text-[#16A34A]" /> Você já garantiu
                      </span>
                      <h3 className="font-extrabold text-[24px] md:text-[26px] leading-none text-[#1B1B1B]">MIA</h3>
                      <p className="text-[14px] md:text-[15px] leading-[1.4] text-[#555]">
                        Seu plano no dia a dia, com a minha equipe.
                      </p>
                    </div>
                    <ul className="flex flex-col gap-2.5 text-[14px] md:text-[15px] leading-[1.4] text-[#1B1B1B]">
                      {MIA_TEM.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <IconCheck className="mt-[3px] w-4 h-4 shrink-0 text-[#3D8B93]" />
                          <span>{item}</span>
                        </li>
                      ))}
                      {MIA_NAO_TEM.map((item) => (
                        <li key={item} className="flex items-start gap-2 text-[#9A9A97]">
                          <IconX className="mt-[3px] w-4 h-4 shrink-0" />
                          <span className="line-through decoration-[#C9C9C6]">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Plano 2: MIA + Minha Paciente (destaque, com preço e botão) */}
                  <div className="relative mt-2 md:mt-0 rounded-xl bg-white border-2 border-[#3D8B93] shadow-[0_10px_34px_rgba(61,139,147,0.25)] px-5 md:px-7 pt-9 pb-7 md:pb-8 flex flex-col gap-5">
                    <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#3D8B93] px-4 py-1.5 text-[11px] md:text-[12px] font-bold uppercase tracking-wide text-white">
                      Acesso à Michelly
                    </span>
                    <div className="flex flex-col gap-2">
                      <h3 className="font-extrabold text-[24px] md:text-[28px] leading-[1.1] text-[#1B1B1B]">
                        MIA + <span className="text-[#3D8B93] whitespace-nowrap">Minha Paciente</span>
                      </h3>
                      <p className="text-[14px] md:text-[15px] leading-[1.4] text-[#3A3A3A]">
                        Tudo da MIA, com a Michelly no seu caso para o resultado vir melhor e
                        mais rápido.
                      </p>
                    </div>

                    <div className="flex flex-col gap-3">
                      <p className="font-bold text-[15px] md:text-[16px] text-[#3D8B93]">Tudo da MIA, mais:</p>
                      <ul className="flex flex-col gap-2.5 text-[14px] md:text-[15.5px] leading-[1.4] text-[#1B1B1B]">
                        {MINHA_PACIENTE_MAIS.map(([forte, resto]) => (
                          <li key={forte} className="flex items-start gap-2">
                            <span className="mt-[2px] inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[4px] bg-[#16A34A] text-white">
                              <IconCheck className="w-3 h-3" />
                            </span>
                            <span>
                              <strong className="font-bold">{forte}</strong>
                              {resto}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="flex flex-col items-center gap-1 [text-align:center] border-t border-[#E5E5E5] pt-5">
                      {PRECO_ANCORA && (
                        <p className="text-[15px] md:text-[16px] leading-[1.4] text-[#1B1B1B] max-w-[340px]">
                          6 consultas comigo no meu consultório custariam{" "}
                          <span className="font-bold text-[#E0524A] line-through whitespace-nowrap">
                            {PRECO_ANCORA}
                          </span>
                        </p>
                      )}
                      <p className="mt-2 font-bold text-[16px] md:text-[17px] leading-[1.35] text-[#1B1B1B] max-w-[340px]">
                        Somente agora, você tem 1 ano de <span className="font-extrabold text-[#3D8B93] whitespace-nowrap">Minha Paciente</span> por 12x de
                      </p>
                      <p className="font-black text-[44px] md:text-[52px] leading-none text-[#3D8B93] tracking-[-0.02em]">
                        {PRECO_PARCELA}
                      </p>
                      <p className="text-[15px] md:text-[16px] text-[#1B1B1B] mt-1">ou {PRECO_AVISTA} à vista.</p>
                    </div>

                    {/* Botão de compra: link pra página one-click da Greenn */}
                    <div className="flex flex-col items-center gap-2.5 [text-align:center]">
                      <a
                        data-mff-one-click=""
                        href={GREENN_ONE_CLICK_URL}
                        className={`${BTN_PRIMARY_CLASS} sm:!w-full !px-5`}
                      >
                        <span>Quero ser paciente da Michelly</span>
                      </a>
                      <p className="text-[13px] md:text-[14px] leading-[1.4] text-[#1B1B1B]">
                        É um clique só. Você não precisa digitar nada de novo.
                      </p>
                    </div>
                  </div>
                </div>

                <p className="[text-align:center] font-bold text-[17px] md:text-[21px] leading-[1.3] text-[#1B1B1B] max-w-[560px]">
                  A MIA te leva longe. Comigo, você chega melhor e mais rápido.
                </p>

                {/* Recuperação de Pix */}
                <div className="w-full rounded-lg bg-white border border-[#E5E5E5] px-5 md:px-10 py-6 md:py-8 flex flex-col items-center gap-4 [text-align:center]">
                  <p className="font-semibold text-[16px] md:text-[19px] leading-[1.35] text-[#1B1B1B] max-w-[520px]">
                    Comprou a MIA no Pix e quer parcelar o <span className="font-extrabold text-[#3D8B93] whitespace-nowrap">Minha Paciente</span> no cartão?
                    Aperte no botão abaixo
                  </p>
                  <a
                    data-mff-checkout-link=""
                    href={PIX_RECOVERY_CHECKOUT_URL}
                    className="inline-flex w-full sm:w-auto items-center justify-center rounded-full bg-[#3D8B93] hover:bg-[#33767D] text-white font-bold uppercase tracking-wide px-8 md:px-12 py-4 md:py-5 text-[16px] md:text-[18px] leading-tight transition-colors"
                  >
                    Quero parcelar
                  </a>
                  <p className="text-[13px] md:text-[15px] leading-[1.5] text-[#1B1B1B] max-w-[420px]">
                    São só 10 vagas para pacientes novas por semana, e esse valor existe
                    só nesta página, enquanto o tempo lá em cima não zerar.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Rodapé escuro, sempre visível (como na referência). */}
      <RodapeInstitucional
        tema="marrom"
        // Esta página vende acompanhamento nutricional — o disclaimer padrão
        // ("não substitui acompanhamento ... nutricional individualizado") se
        // contradiria com a oferta. Versão sem essa parte, só aqui.
        disclaimer="Este produto não substitui acompanhamento médico. Resultados variam de pessoa para pessoa."
      />

      {/* Player Vturb */}
      <Script id={`vturb-${VTURB_PLAYER_ID}`} src={VTURB_PLAYER_SRC} strategy="afterInteractive" />

      {/* Contagem regressiva de 15:00 desde o carregamento + reveal da oferta
          aos 09:05 de vídeo. ?preview=1 revela tudo imediatamente (só pra
          conferir layout). */}
      <Script id="obg-c-reveal" strategy="afterInteractive">
        {`(function(){
  var PLAYER_ID = ${JSON.stringify(VTURB_PLAYER_ID)};
  var AT = ${REVEAL_AT_SECONDS};
  var COUNTDOWN = ${COUNTDOWN_SECONDS};
  var IDS = ["obg-c-offer"];
  var revealed = false;

  function getCurrentTime(){
    var el = document.getElementById(PLAYER_ID);
    if (!el) return null;
    if (typeof el.currentTime === "number") return el.currentTime;
    if (typeof el.getCurrentTime === "function") {
      try { var t = el.getCurrentTime(); if (typeof t === "number") return t; } catch(e){}
    }
    try {
      var sr = el.shadowRoot;
      if (sr) { var v = sr.querySelector("video"); if (v && typeof v.currentTime === "number") return v.currentTime; }
    } catch(e){}
    var v2 = el.querySelector ? el.querySelector("video") : null;
    if (v2 && typeof v2.currentTime === "number") return v2.currentTime;
    return null;
  }

  function pad(n){ return (n < 10 ? "0" : "") + n; }
  function startCountdown(){
    var out = document.getElementById("obg-c-countdown");
    if (!out) return;
    var end = Date.now() + COUNTDOWN * 1000;
    function tick(){
      var left = Math.max(0, Math.round((end - Date.now()) / 1000));
      out.textContent = pad(Math.floor(left / 60)) + ":" + pad(left % 60);
      if (left <= 0) clearInterval(cv);
    }
    tick();
    var cv = setInterval(tick, 1000);
  }

  function revealAll(){
    if (revealed) return;
    revealed = true;
    for (var i = 0; i < IDS.length; i++) {
      var node = document.getElementById(IDS[i]);
      if (node) { node.setAttribute("data-revealed", "true"); node.setAttribute("aria-hidden", "false"); }
    }
  }

  startCountdown();

  // ?preview=1 → revela tudo na hora (conferência de layout; não usar em tráfego).
  if (/[?&]preview=1(&|$)/.test(location.search)) { revealAll(); return; }

  var iv = setInterval(function(){
    var t = getCurrentTime();
    if (typeof t === "number" && t >= AT) { revealAll(); clearInterval(iv); }
  }, 1000);
})();`}
      </Script>

      {/* Repassa token/s_id/ch_id da compra e as UTMs pros links da Greenn —
          ver greennOneClickScript em lib/greenn-upsell.ts. */}
      {/* Botão configurado no painel da Vturb (dentro do vídeo): mesma aba,
          token/s_id/ch_id da venda + UTMs da sessão, e avisa o GTM. */}
      <VturbCheckoutUtm />
      <Script id="greenn-one-click" strategy="afterInteractive">
        {greennOneClickScript()}
      </Script>
    </main>
  );
}
