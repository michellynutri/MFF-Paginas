import { NextResponse } from "next/server";

// Vagas da MIA que restam na semana, pra faixa do topo da /mia-vsl e da /bio
// (FaixaVagas). Número REAL: capacidade semanal definida pelo Vinícius (30, em
// 02/12/2026) menos as compras da semana (segunda 00:00 de São Paulo até agora).
//
// As compras vêm do feed de onboarding do app da MIA (GET /api/crm/onboarding,
// o mesmo que alimenta a planilha do CRM), lido aqui no servidor com o segredo
// MIA_CRM_FEED_SECRET. Daqui só sai a contagem: nenhum dado de compradora chega
// ao navegador. Sem o segredo, ou se o app não responder, devolve
// `restantes: null` e a faixa simplesmente não mostra vagas — nunca um número
// inventado.
const VAGAS_POR_SEMANA = 30;
const FEED_URL = "https://plano.metodometabolicofeminino.com.br/api/crm/onboarding";
const CACHE_SEGUNDOS = 60;

export const dynamic = "force-dynamic";

// Segunda-feira 00:00 de São Paulo (UTC-3) da semana de `agora`.
function inicioDaSemana(agora: Date): Date {
  const brt = new Date(agora.getTime() - 3 * 3_600_000);
  const desdeSegunda = (brt.getUTCDay() + 6) % 7;
  const meiaNoite = Date.UTC(brt.getUTCFullYear(), brt.getUTCMonth(), brt.getUTCDate() - desdeSegunda);
  return new Date(meiaNoite + 3 * 3_600_000);
}

async function vendidasNaSemana(): Promise<number | null> {
  const segredo = process.env.MIA_CRM_FEED_SECRET;
  if (!segredo) return null;
  try {
    const res = await fetch(FEED_URL, {
      headers: { authorization: `Bearer ${segredo}` },
      next: { revalidate: CACHE_SEGUNDOS },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    const dados = (await res.json()) as { rows?: Array<{ paidAt?: string }> };
    if (!Array.isArray(dados.rows)) return null;
    const desde = inicioDaSemana(new Date()).getTime();
    return dados.rows.filter((r) => r.paidAt && Date.parse(r.paidAt) >= desde).length;
  } catch {
    return null;
  }
}

export async function GET() {
  const vendidas = await vendidasNaSemana();
  const restantes = vendidas === null ? null : Math.max(0, VAGAS_POR_SEMANA - vendidas);
  return NextResponse.json(
    { total: VAGAS_POR_SEMANA, restantes },
    { headers: { "cache-control": `public, s-maxage=${CACHE_SEGUNDOS}, stale-while-revalidate=300` } },
  );
}
