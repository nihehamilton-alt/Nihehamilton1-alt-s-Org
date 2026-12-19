👑 REI RUN — ESPECIFICAÇÃO TÉCNICA E COMERCIAL DEFINITIVA (VERSÃO REAL 1.0.0)
O Jogo Oficial do Rei Zero — Criado por Hamilton David Nihefe Muenda (ZERO)
Frase Oficial: "CORRE REI. DESVIA. COROA É DE QUEM MERECE."
Categoria: Jogo de corrida multijogador em tempo real com apostas de habilidade (2D e 3D) · Pronto para licenciamento Marca branca
 * PORQUE O REI RUN É ÚNICO NO MERCADO DE CASAS DE APOSTAS
   A maioria dos jogos de apostas e acidente/cassino segue a mesma fórmula: um jogador sozinho, esperando que um algoritmo aleatório (RNG) decida se ganha ou perde.
   O CORRA REI cria uma categoria própria para operadores e casas de apostas:
| Diferencial | Jogos de Casino / Crash Tradicionais | CORRA REI |
|---|---|---|
| Resultado | Sorte/RNG de casa | 100% habilidade, reflexos e leitura de pista |
| Jogadores por partida | Individual (1 contra a máquina) | 1 a 5 jogadores reais simultâneos na mesma pista |
| Duração & Retenção | Rápido mas repetitivo e passivo | 40 segundos exatos de ação intensa e competitiva |
| Aquisição Viral | Custo alto por jogador | Convites diretos via WhatsApp, Instagram (Web Share), Facebook, Link e QR Code |
| Imersão Social | Inexistente | Chat de voz WebRTC em direto, chat de texto e 5 reações ao vivo |
| Identidade Cultural | Genérica (avião, foguete, frutas) | Originalidade angolana e africana autêntica (Marginal de Luanda) |
| Justiça Visível | Algoritmo fechado | Semente partilhada (raceSeed), movimento real e Photo Finish ao milímetro |
| Receita para a Casa | Dependente de margem agressiva | Pote líquido sustentável com "As 3 Torneiras do Rei" + Loja + Passe mensal |
 * CONCEITO: 100% HABILIDADE, ZERO SORTE, ZERO "PAY-TO-WIN"
   Regra de Ouro: nenhum jogador "morre" e nenhum item pago aumenta velocidade ou dá vantagem injusta. Todos os avatares compráveis são puramente cosméticos.
 * Colisões sem eliminação: tropeçar em um obstáculo apenas desacelera o corredor momentaneamente — a vitória pertence a quem desvia melhor, domina o tempo do salto/deslize e gere o Dash até ao Trono Real.
 * Mesma pista para todos: o servidor gera uma semente única (raceSeed) no arranque. Todos os jogadores na mesma sala enfrentam exatamente os mesmos obstáculos, ordem de ondas e clima aleatório.
 * Início sincronizado: o servidor define um instante comum futuro (syncedRaceStartAt) para que todos iniciem a contagem e a corrida ao mesmo tempo.
 * Movimento 100% real: cada avatar humano na tela dos adversários espelha apenas a telemetria real enviada pelo respetivo jogador (faixa, distância, salto, deslize, dash e tropeço) — nunca movimento simulado ou inventado.
 * MULTIPLAYER REAL (1, 2, 3, 4 OU 5 JOGADORES) + VOZ + VIRALIDADE
 * Qualquer tamanho de partida: funciona em treino solo contra bots, duelo 1v1 (2 jogadores), corrida de 3, 4 ou sala cheia de 5 jogadores humanos na mesma pista de 5 faixas.
 * Convites virais integrados (LobbyRoom):
   * WhatsApp (mensagem pronta com nome da sala, código, entrada e link direto).
   * Instagram / Compartilhamento nativo (via Web Share API, com fallback automático para cópia do link).
   * Facebook e copiar link direto.
   * QR Code dinâmico (geração instantânea, download da imagem e leitor por câmara integrado via jsqr).
 * Chat de Voz Real em Direto (VoiceChatContext + /ws/voice):
   * Comunicação WebRTC pessoa para pessoa sinalizada pelo servidor /ws/voice.
   * Deteção de quem está a falar (VoiceSpeakerOverlay), analisador de áudio dinâmico, ondas sonoras visuais, processamento de áudio/buffer adaptativo, silenciar microfone e silenciar todos.
   * Histórico local de atividade de voz da sessão.
 * Controlo de Sala e Fairness:
   * Líder exclusivo (identificado por coroa dourada) é o único autorizado a iniciar a partida ou remover participantes — validado no servidor (403 para não-líderes).
   * Revanche com botão "Pronto" (Verificação de prontidão): convidados confirmam prontidão e o líder vê a contagem Prontos X/Y antes da largada. O estado repõe automaticamente após cada corrida.
   * Indicador de ligação em tempo real: estado Online / A reconectar no lobby e aviso visual de sinal atrasado na pista e no mini-radar.
   * Sem chat de texto no lobby e Modo Espectador Fantasma (para quem entra numa corrida em curso).
 * Reações rápidas em corrida (QuickEmoteBar): 5 emotes (🔥, 👑, 😂, ⚡, 👏, teclas 1–5) que flutuam sobre a faixa do remetente, sincronizados em tempo real via /ws/room com limite anti-spam (600ms) no servidor.
 * Preenchimento com Bots Angolanos (16 perfis rotativos): Kota Banza, Zito Kuduro, Tia Maria Zunga, Beto Candonga, Kizomba Flash, Nadia Benguela, Dany Da Ilha, Sónia Lobito, Tchilara Zamba, Hélder Maianga, Julia Huambo, Mateus Rangel, Celia Namibe, Paulo Samba, Vania Kipaca e Rui Lubango.
 * JOGABILIDADE, TEMPO DE PARTIDA E NOVOS SISTEMAS
 * Duração, Modos e Fases:
   * Duração exata: 40 segundos por partida (TOTAL_GAME_TIME_SECONDS = 40), com aproximação ao Trono Real a partir dos 30s.
   * Fases progressivas:
     * 0 a 20s: Ritmo inicial (velocidade base 10.2).
     * 20 a 40s: MODO REI DIFÍCIL (velocidade base 12.2, espaçamento mais curto entre ondas).
   * Alternância visual fluida: Modo 2D (Tela 2D) / Modo 3D (Three.js WebGL) · Modo Dia / Modo Noite.
 * Controlos:
   * Mobile (gestos táteis): deslizar esquerda/direita (faixas), cima (saltar), baixo (agachar/deslizar), toque duplo (Dash).
   * Desktop (teclado): A/D ou ←/→ (faixas), W/↑/Espaço (saltar), S/↓ (agachar/deslizar), Shift (Dash), teclas 1–5 (reações rápidas).
 * Física, Combo e Dash:
   * Salto atlético (~0,41s no ar), deslize (520ms) e Dash (420ms com recarga base de 4 segundos).
   * Combo de manobras ligado ao Dash e ao som: cada salto ou deslize limpo sobe o combo (zera se tropeçar), acelera a recarga do Dash (-0.8s, -1.3s a partir de 3x e recarga total a cada 5x) e aumenta a intensidade da claque sonora (disparando o Coro do Rei a cada 5x).
 * Temas / Climas 100% Aleatórios por Partida (Sem Escolha Manual):
   * Sincronizados pela raceSeed para todos na mesma sala:
     * ☀️ Sol: pista seca e dourada (100% de aderência lateral).
     * 🌧️ Chuva: asfalto molhado, gotas diagonais e salpicos (74% de aderência lateral).
     * ❄️ Neve Escorregadia: neve a cair, pista gelada e deslize lateral acentuado (48% de aderência — exige antecipação!).
     * 🌑 Escuridão: noite fechada com foco de luz sobre o corredor e visibilidade reduzida à distância.
 * Imersão, Áudio e Pós-Corrida:
   * Claque da Pista (RaceSoundboard): 5 clipes curtos sintetizados via Web Audio API (Rugido Arena, Palmas Nitro, Buzina Real, Vuvuzela, Coro do Rei), automáticos nas manobras ou manuais, com modo Mix 5.
   * Chegada por foto: mostra no pódio a distância exata em decimais e a diferença em metros e milissegundos/segundos entre os primeiros classificados, destacando finais decididos ao milímetro.
   * Recordes Pessoais & 5 Medalhas de Domínio (guardados localmente): melhor distância por clima, maior combo, vitórias, corridas e medalhas (500m+, Combo 5x, 3 Vitórias, Sem Tropeços, 4 Climas).
   * Missões Diárias (4 missões com recompensa em Kz): Aquecimento na Marginal (2 corridas), Caçador de Kwanzas (25 moedas), Presença no Pódio (2 Top 3) e Conquista da Coroa (1 vitória).
   * Cerimônia de Vitória: coroação animada, confetes e partilha de resultado.
 * AUTENTICIDADE E ORIGINALIDADE ANGOLANA / AFRICANA
 * Cenário: Marginal de Luanda com palmeiras ao vento, táxis azul e branco, candongueiros, zungueiras, música/efeitos de ambiente africano (Kuduro, Vuvuzela, Coro do Rei).
 * 15 códigos de idioma suportados (src/types/game.ts), incluindo Português (pt), Inglês (en), Línguas nacionais de Angola — Umbundo (umb), Kimbundo (kmb) e Kikongo (kik) —, além de es, es-CO, es-MX, fr, de, it, zh-CN, zh-TW, ar-EG e sw.
 * 11 moedas globais com conversão automática ao vivo (open.er-api.com, cache 6h): AOA (Kz), USD ($), BRL, EUR, ZAR, MXN, CNY, TWD, EGP, GBP e NGN.
 * OS 10 AVATARES OFICIAIS (NOMES E PREÇOS REAIS NA LOJA)
   (Substitui a lista antiga do GitHub pelos 10 avatares que existem hoje em src/data/avatars.ts)
| # | Avatar | Título | Preço | Desbloqueio |
|---|---|---|---|---|
| 1 | Rei Zero | Monarca da Marginal | 0 Kz | Padrão (grátis) |
| 2 | Líder Supremo | Shake Elétrico | 2.500 Kz | Loja |
| 3 | Pantera da Marginal | Velocista Carmesim | 3.500 Kz | Loja |
| 4 | Fúria do Samba | Sprint Explosivo | 4.500 Kz | Loja |
| 5 | Espectro Roxo | Sombra Urbana | 6.000 Kz | Loja |
| 6 | Diamante da Lunda | Viseira Cristalina | 7.500 Kz | Loja |
| 7 | Princesa Samakaka | Nobreza Tradicional | 9.000 Kz | Loja |
| 8 | Primeiro General | Tática Blindada | 11.000 Kz | Loja |
| 9 | Mestre da Ginga | Esquiva Perfeita | 13.500 Kz | Loja |
| 10 | Imperador de Ouro | Lenda Suprema | 18.000 Kz | Loja |
 * OS 10 OBSTÁCULOS DE LUANDA E 3 POWER-UPS (VALORES REAIS)
 * Obstáculos (src/data/obstacles.ts):
   * Buraco da Marginal (baixo — saltar/deslizar)
   * Bacia de Zungueira (baixo — salto limpo)
   * Candongueiro Parado (alto — mudar de faixa)
   * Tambor de metal (baixo — saltar)
   * Barreira da Polícia (barreira — mudar de faixa)
   * Táxi Azul e Branco (alto — saltar/contornar)
   * Balde de Água (baixo — saltar/deslizar)
   * Cão da Marginal (baixo — saltar)
   * Fios Elétricos Caídos (alto — agachar e deslizar)
   * Montra / Banca de Rua (barreira — desvio lateral)
 * Power-Ups (src/data/obstacles.ts — durações corrigidas contra a ficha antiga):
   * Nitro Cube: +35% velocidade por 4 segundos (a ficha antiga indicava 3s).
   * Chapéu do Kudurista: imunidade a tropeços por 5 segundos (a ficha antiga indicava 3s).
   * Gasosa Gelada: bónus imediato de moedas douradas e energia.
 * MONETIZAÇÃO ("AS 3 TORNEIRAS DO REI") & WHITE-LABEL
 * Entradas e Distribuição Real por Lotação (src/data/currency.ts):
   * Faixa de entrada configurável: 50 Kz a 5.000.000 Kz (com fichas rápidas convertidas automaticamente para qualquer moeda).
   * A divisão entre Casa e Criador segue a proporção 2:1:
| Jogadores | 1º Lugar | 2º Lugar | 3º Lugar | 4º / 5º | Total Jogadores | Casa | Criador |
|---|---|---|---|---|---|---|---|
| 5 Jogadores | 50% | 20% | 20% (aposta devolvida) | 0% | 90% | 6,7% | 3,3% |
| 4 Jogadores | 40% | 27,5% | 25% (aposta devolvida) | 0% | 92,5% | 5% | 2,5% |
| 3 Jogadores | 50% | 40% | 0% | — | 90% | 6,7% | 3,3% |
| 2 Jogadores (1v1) | 85% | 0% | — | — | 85% | 10% | 5% |
(Exemplo com 5 jogadores × 500 Kz = 2.500 Kz: 1º recebe 1.250 Kz, 2º recebe 500 Kz, 3º recupera os 500 Kz, 4º/5º recebem 0 Kz; sobram 250 Kz divididos em ~166 Kz Casa + ~84 Kz Criador.)
 * Receitas Extras:
   * Loja de Avatares Cosméticos: 9 avatares pagos (2.500 Kz a 18.000 Kz).
   * Passe do Rei: subscrição mensal configurada em 5.000 Kz/mês.
   * Solução White-Label para Casas de Apostas (OperatorSelector): já inclui temas intercambiáveis demonstrativos para REI ZERO, BetAngola, Elephant Bet, BantuBet e Aposta Premier.
 * PAINEL DO CRIADOR (/admin-rei-zero)
 * 4 separadores ativos: Visão Geral / Royalties & Simulador de Escalonamento, Operadores, Partidas (filtro servidor vs. local + sincronização offline) e Ao Vivo (salas e canais de voz ativos em tempo real).
 * Acesso protegido com SHA-256 (com implementação fallback em JS caso crypto.subtle não esteja disponível).
 * Exportação real de relatórios: CSV e PDF (via jsPDF + jspdf-autotable).
 * Cláusula legal (AdminPanel.tsx): PROPRIEDADE INTELECTUAL DE HAMILTON DAVID NIHEFE MUENDA - O ZERO | ROYALTIES: 10% GGR | ESCALONAMENTO: 15% ACIMA DE 10.000 PARTIDAS/DIA | 20% ACIMA DE 50.000 PARTIDAS/DIA | REVISÃO 12 MESES.
 * ARQUITETURA TÉCNICA, ANTI-CHEAT E TRANSPARÊNCIA COMERCIAL
 * Front-end: React 19.0.1, TypeScript 7.0.2, Vite 8.3.0, Tailwind CSS 4.3.3, Framer Motion 14.14.0 / motion 12.23.24.
 * Renderização: Canvas 2D + Three.js 0.186.1 (WebGL 3D).
 * Áudio: API de áudio da Web procedural + voz WebRTC (VoiceChatContext).
 * Backend: Express 4.21.2 (server.ts) + WebSockets (ws 8.23.0) com dois canais dedicados: /ws/sala (estado da sala, arranque sincronizado, telemetria, emotes, prontidão, chat) e /ws/voz (sinalização de voz WebRTC).
 * Detecção Contínua de Colisões (CCD): checkObstacleCollision em src/game/engine.ts usa caixa varrida (limites Y varridos) (sweptObsMinY = obsBox.minY - Math.max(speed, 6)) para evitar que o corredor atravesse obstáculos em alta velocidade.
 * Anti-Cheat e Integridade: semente determinística partilhada (raceSeed), arranque sincronizado (syncedRaceStartAt), tolerância de 400ms na largada, reconciliação por serverTime, validação de liderança exclusiva no servidor, cooldown de emotes (600ms), ClientTelemetryValidator com deteção e envio de anomalias (/api/telemetry/anomalies/batch).
 * Outros Utilitários Reais: qrcode + jsqr, jspdf + jspdf-autotable, ProvablyFairModal, sincronização offline (offlineSync.ts).
Nota de Transparência Comercial (Pronto para Due Diligence)
100% operacional hoje no produto: toda a jogabilidade 2D/3D (40s), multiplayer real 1–5 jogadores, voz WebRTC, convites virais + QR Code, liderança exclusiva, botão "Pronto", combo ligado ao Dash/som, claque sonora, emotes em direto, climas aleatórios sincronizados (incluindo neve escorregadia e escuridão), Photo Finish, recordes e medalhas, missões diárias, loja, 15 idiomas, 11 moedas, temas White-Label, CCD, monitorização de anomalias e painel /admin-rei-zero com exportação CSV/PDF.
Próximo passo na integração comercial com a casa de apostas: ligar os saldos reais, carteira em base de dados de produção, KYC/autenticação do operador e os gateways de pagamento reais (Multicaixa Express, Unitel Money e PayPal), que hoje constam no painel administrativo como estrutura demonstrativa/relatório — assim como harmonizar comercialmente no contrato o modelo de royalties entre a cláusula do rodapé legal (10% / 15% / 20%) e o split técnico atual das partidas (2:1 Casa/Criador em src/data/currency.ts).
