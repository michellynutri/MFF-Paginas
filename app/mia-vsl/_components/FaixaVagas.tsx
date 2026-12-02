"use client";

import { useEffect, useState } from "react";
import { rotuloDia, slaDueKey } from "@/lib/dias-uteis";
import { PITCH_SECONDS, VTURB_VIDEO_MIA } from "./constants";

// Faixa de urgência no topo da página (02/12/2026; entrou no lugar da faixa
// amarela de Black Friday). Começa escondida; no instante em que o botão da
// Vturb ("ACESSO IMEDIATO LIBERADO", dentro do vídeo) aparece, ela TOMA O LUGAR
// da faixa preta "ESTE VÍDEO SAI DO AR HOJE" (classe `bf-aberta` no <html>
// esconde a .faixa-sai-do-ar) e fica. Uma faixa só, nunca duas empilhadas, e da
// mesma altura da preta: o vídeo não se mexe e o botão da Vturb, no rodapé do
// vídeo, continua na dobra do celular (o cuidado do PR #32).
//
// Ela alterna duas mensagens, as duas com dado REAL:
//  1. "Restam X de 30 vagas" + barrinha — X vem de /api/mia-vagas (capacidade
//     da semana menos as compras da semana no app da MIA), relido a cada minuto.
//     Sem número (API fora) ou com zero vagas, essa mensagem não aparece: nunca
//     se mostra número inventado.
//  2. "Entre hoje e receba seu plano até sexta, 04/12" — prazo de 2 dias úteis
//     da equipe (lib/dias-uteis.ts, a mesma regra do app), calculado no relógio
//     de quem abre a página.
//
// Como sabe que o botão abriu: a cada 500 ms olha (1) se existe dentro do
// <vturb-smartplayer> um <a> pra greenn.com.br de fato visível (o player deixa
// o botão no DOM o tempo todo, com visibility:hidden, e só o mostra no segundo
// do painel); e (2) como reserva, se a posição do vídeo (el.currentTime) já
// passou de PITCH_SECONDS, o mesmo segundo do painel. Não depende de evento da
// Vturb (ela não avisa quando o botão entra).
const TROCA_MS = 4500;
const RELER_VAGAS_MS = 60_000;

type Vagas = { total: number; restantes: number };

export function FaixaVagas() {
  const [aberta, setAberta] = useState(false);
  const [vagas, setVagas] = useState<Vagas | null>(null);
  const [prazo, setPrazo] = useState<string | null>(null);
  const [vez, setVez] = useState(0);

  // Abre quando o botão da Vturb aparece.
  useEffect(() => {
    if (VTURB_VIDEO_MIA === "") return;
    let aberto = false;

    function abrir() {
      if (aberto) return;
      aberto = true;
      document.documentElement.classList.add("bf-aberta");
      setAberta(true);
    }

    // "Visível" = tem tamanho E nenhum ancestral até o player esconde
    // (visibility, display, opacity). Checar só tamanho abre cedo.
    function realmenteVisivel(a: HTMLElement) {
      const r = a.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return false;
      let el: HTMLElement | null = a;
      while (el && el.tagName.toLowerCase() !== "vturb-smartplayer") {
        const cs = getComputedStyle(el);
        if (cs.visibility === "hidden" || cs.display === "none" || Number(cs.opacity) === 0) return false;
        el = el.parentElement;
      }
      return true;
    }

    function botaoVisivel() {
      const links = document.querySelectorAll<HTMLAnchorElement>("vturb-smartplayer a[href]");
      for (const a of links) {
        if (!/(^|\.)greenn\.com\.br$/.test(a.hostname)) continue;
        if (realmenteVisivel(a)) return true;
      }
      return false;
    }

    function passouDoPitch() {
      if (!(PITCH_SECONDS > 0)) return false;
      const el = document.getElementById(`vid-${VTURB_VIDEO_MIA}`) as
        | (HTMLElement & { currentTime?: number })
        | null;
      if (!el) return false;
      let pos = 0;
      try {
        pos = Number(el.currentTime) || 0;
      } catch {
        pos = 0;
      }
      return pos >= PITCH_SECONDS;
    }

    // ?faixa=1 abre na hora (só pra conferir o layout; não usar em tráfego).
    if (/[?&]faixa=1(&|$)/.test(window.location.search)) {
      abrir();
      return;
    }

    const t = window.setInterval(() => {
      if (botaoVisivel() || passouDoPitch()) {
        abrir();
        window.clearInterval(t);
      }
    }, 500);
    return () => window.clearInterval(t);
  }, []);

  // Vagas reais (relidas a cada minuto) e prazo do plano.
  useEffect(() => {
    let vivo = true;
    async function ler() {
      try {
        const res = await fetch("/api/mia-vagas", { cache: "no-store" });
        if (!res.ok) return;
        const d = (await res.json()) as { total?: number; restantes?: number | null };
        if (!vivo) return;
        if (typeof d.total === "number" && typeof d.restantes === "number") {
          setVagas({ total: d.total, restantes: d.restantes });
        } else {
          setVagas(null);
        }
      } catch {
        // sem número, a faixa mostra só o prazo
      }
    }
    setPrazo(rotuloDia(slaDueKey(new Date())));
    ler();
    const t = window.setInterval(ler, RELER_VAGAS_MS);
    return () => {
      vivo = false;
      window.clearInterval(t);
    };
  }, []);

  const temVagas = vagas !== null && vagas.restantes > 0;
  const mensagens: Array<"vagas" | "prazo"> = [];
  if (temVagas) mensagens.push("vagas");
  if (prazo) mensagens.push("prazo");

  // Alterna as mensagens enquanto a faixa está aberta.
  useEffect(() => {
    if (!aberta || mensagens.length < 2) return;
    const t = window.setInterval(() => setVez((v) => v + 1), TROCA_MS);
    return () => window.clearInterval(t);
  }, [aberta, mensagens.length]);

  // A regra que esconde a faixa preta vai sempre, pra não piscar: no momento
  // em que a classe entra no <html>, uma some e a outra aparece.
  const css = `
    .bf-aberta .faixa-sai-do-ar{display:none}
    @keyframes faixa-vagas-entra{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}
    .faixa-vagas-msg{animation:faixa-vagas-entra .4s ease-out both}
    @keyframes faixa-vagas-pulso{0%,100%{opacity:1}50%{opacity:.35}}
    .faixa-vagas-ponto{animation:faixa-vagas-pulso 1.4s ease-in-out infinite}
    @media (prefers-reduced-motion: reduce){.faixa-vagas-msg,.faixa-vagas-ponto{animation:none}}
  `;

  if (!aberta || mensagens.length === 0) return <style>{css}</style>;

  const atual = mensagens[vez % mensagens.length];
  // Cor pela quantidade real de vagas: verde com folga, amarelo a partir de 10,
  // vermelho a partir de 5. A mensagem do prazo usa a mesma cor (a faixa não
  // pisca de cor a cada troca).
  const nivel = !temVagas ? "calmo" : vagas.restantes <= 5 ? "critico" : vagas.restantes <= 10 ? "alerta" : "calmo";
  const cores = {
    calmo: { faixa: "bg-[#0B6B34] text-white", trilho: "bg-white/30", barra: "bg-white", ponto: "bg-[#5CFF8F]" },
    alerta: { faixa: "bg-[#FFE600] text-black", trilho: "bg-black/20", barra: "bg-black", ponto: "bg-[#D11A0A]" },
    critico: { faixa: "bg-[#D11A0A] text-white", trilho: "bg-white/30", barra: "bg-white", ponto: "bg-white" },
  }[nivel];
  const ocupadas = temVagas ? Math.round(((vagas.total - vagas.restantes) / vagas.total) * 100) : 0;

  return (
    <div role="status" aria-live="polite" className={`${cores.faixa} transition-colors duration-500`}>
      {/* Altura fixa, igual à da FaixaSaiDoAr (45,25 px no celular, 53 px no
          desktop): o vídeo não se mexe, nem quando as mensagens alternam. Uma
          linha só: a fonte acompanha a largura da tela no celular. O divisor
          28 foi medido pro texto mais comprido (o do prazo, ~46 caracteres em
          DM Sans bold caixa alta). Texto mais comprido → medir de novo. */}
      <p
        key={atual}
        className="faixa-vagas-msg mx-auto flex max-w-[1180px] items-center justify-center gap-2 px-4 h-[45.25px] md:h-[53px] text-center font-sans font-bold uppercase text-[clamp(10px,calc((100vw_-_34px)/28),15px)] md:text-[20px] leading-[21.25px] md:leading-[25px] tracking-[0.01em] whitespace-nowrap"
      >
        {atual === "vagas" && temVagas ? (
          <>
            <span aria-hidden className={`faixa-vagas-ponto inline-block h-2 w-2 md:h-2.5 md:w-2.5 shrink-0 rounded-full ${cores.ponto}`} />
            <span>
              {vagas.restantes === 1 ? "Resta" : "Restam"}{" "}
              <span className="tabular-nums text-[1.25em] leading-none">{vagas.restantes}</span> de {vagas.total}{" "}
              {vagas.restantes === 1 ? "vaga" : "vagas"}
            </span>
            <span aria-hidden className={`inline-block h-1.5 md:h-2 w-14 md:w-24 shrink-0 overflow-hidden rounded-full ${cores.trilho}`}>
              <span className={`block h-full rounded-full ${cores.barra}`} style={{ width: `${ocupadas}%` }} />
            </span>
          </>
        ) : (
          <span>Entre hoje e receba seu plano até {prazo}</span>
        )}
      </p>
      <style>{css}</style>
    </div>
  );
}
