// Página de vendas do MIA (21/10/2026) — modelo da página da Thaize Tavares
// (thaizetavares.com.br/aula-gratuita-fechamento): faixa preta no topo com
// "ESTE VÍDEO SAI DO AR HOJE, dd/mm" e a VSL logo abaixo. Nada mais na página:
// o botão de compra é configurado DENTRO do vídeo, no painel da Vturb.

// VSL MMF+MIA (edição v8, 45:09, app real nos mockups e depoimentos sem nome,
// entregue 30/10/2026). Preencher com o id do player (embed 9:16; trocas:
// 21/10 6ad7b963… → 6ad91d58…; 31/10 → 6ae53672…). Vazio = palco com aviso.
export const VTURB_VIDEO_MIA: string = "6ae53672ced384a606ec1fe7";
export const VTURB_ACCOUNT_ID = "9209a5ac-0a42-43b5-9c1f-7d310e9d3d33";

// Vai pro checkout como ?variante=mia-vsl (botão da Vturb passa pelo
// VturbCheckoutUtm, que leva UTMs + variante na mesma aba).
export const VARIANTE = "mia-vsl";

// Faixa "Condição Especial de Black Friday" (08/11/2026): aparece no topo da
// página quando o botão da Vturb abre dentro do vídeo (ver FaixaBlackFriday).
// BF_PITCH_SECONDS é só a RESERVA, caso a faixa não enxergue o botão no DOM:
// tem que ser o mesmo segundo do botão no painel da Vturb. Mudou no painel →
// mudar aqui. 0 desliga a reserva.
// 02/12/2026: botão adiantado de 1968 (32:48) pra 1925 (32:05) — logo depois
// do preço ("12 parcelinhas de R$ 30 ou R$ 297 à vista" termina em 32:02 e
// "Isso mesmo, meu amor, só isso" em 32:04). Havia perda entre o preço e o
// botão.
export const BF_FAIXA_TEXTO = "Último dia condição especial de Black Friday";
export const BF_PITCH_SECONDS = 1925;
