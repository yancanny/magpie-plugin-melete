# Histórico de alterações

## 0.9.28 — 2026.12.31

- Corrigido o problema em que o painel ficava em branco ao abrir Compartilhar: faltava `.stats` em `collectProjects()` ao ler `meta.stats.shareStats.projects`, causando um `TypeError` em análises recentes.

## 0.9.27 — 2026.12.31

- Adicionadas as 8 entradas localizadas que faltavam em `0.9.26`, corrigindo a falha no teste `export-qa`.
- Manifesto da habilidade integrada sincronizado para `melete-skill 0.11.18`.

## 0.9.26 — 2026.12.31

- Cinco áreas refinadas sem bordas laterais em crescente: removidas as três barras de pistas em `04 Autorretrato`, notas de margem em `03 Carta da IA` em cartões limpos com coordenadas em uma linha e botão fechar de `11.5px`, e sugestões de `02 Revisão colaborativa` em grade de cartões numerados com barra arredondada e animações CSS suaves.
- «Seu novo mundo» simplificado: mantidas apenas as abas `Escolhas` e `Biblioteca`; removidos `Sobre`, `Explorar` e o cabeçalho `Deste espelho`, atualizando para `Catálogo integrado / Combinado com esta análise`.
- Linguagem mais direta nos prompts e rótulos: conclusão no início do cartão (`title-behavior-sentence` removido), rótulos atualizados em 9 idiomas para autorretrato e reflexão livre (`Impressão geral` / `Nota da IA autora` / `Recado para depois`) e lista de participantes recolhível na assinatura da IA.

## 0.9.25 — 2026.12.30

- A capa da revisão agora aparece apenas em `01 Espaço de memória` e foi mesclada ao cabeçalho em um único cartão com linha divisória fina (topo: ano, título, resumo expansível, pergunta, intenção e emblema; base: `01 · Espaço de memória` e introdução; sem divisória se não houver dados de memória).
- A capa superior foi ocultada em `02 Revisão de colaboração`, `03 Carta da IA`, `04 Autorretrato` e `05 Revisão livre` para abrir diretamente no conteúdo principal.

## 0.9.24 — 2026.12.30

- Corrigido o visual quebrado dos três mini cartões de perfil em `02 Revisão de colaboração`: restauradas 28 regras CSS `.mel-def-*` removidas por engano na limpeza estática de `0.9.23`, recolocando o padrão geométrico ao fundo com títulos serif, etiquetas e rodapé alinhados.
- Corrigido o corte vertical e da hora no seletor superior (`mel-history-select`): especificidade elevada para `.mel .mel-history-select` (e `.mel .mel-year-select`) para impedir o `padding: 10px 12px` de `.mel select`, `max-width` ampliado para `260px` e `color-scheme` claro/escuro adicionado.

## 0.9.23 — 2026.12.30

- Carta da IA paralelizada com o Plano C: por padrão, o primeiro lote começa com trechos anonimizados filtrados por faixas de tempo e adiciona pistas de autoobservação sem bloquear na segunda etapa; o denominador de progresso agora é fixo desde o início.
- Simplificação de código e prévias atualizadas: removidos `memEdits`, tipos descontinuados (`modeMeter / dotMatrix / pills`) e a antiga camada `blocks`, `lens/methods.json` passou a vir via `/state` (`dist/client.js` ~466 KB menor) e o filtro `local-sc-` foi restaurado na exportação pública; as imagens do README usam URLs raw do GitHub, `docs/demo` saiu do pacote npm e as 8 imagens de exemplo foram recriadas.

## 0.9.22 — 2026.12.29

- Adicionados cartões de definição dos 3 domínios (`domainProfiles`) em `02 Revisão colaborativa` e nas imagens `03 / 04 / 05`, com títulos elásticos, eixos qualitativos sem números e 8 famílias de padrões geométricos offline para os 8 temas em modo claro e escuro.
- Cartões comuns seguem grade de 2 colunas de mesma altura e cartões especiais ocupam faixas em largura total mantendo todas as ações e botões de cópia. Ganhos/custos e citações usam estilo sem bordas (`＋ / －` e `“`), e `01 Espaço de memória` ganha layout Bento adaptável a qualquer período.
- Corrigido o seletor de modelo do Antigravity (exibia `DSH`), o alinhamento da prévia de compartilhamento, a sobreposição na capa e a altura do botão de exportação. As placas de `07` ficam sem borda e com tamanho igual (`#f6f0e3` / `#252a33`); exportação estática concluída para todos os 31 artefatos da Revisão livre, além de ajustes em fontes, corte por palavra, quebras e separadores de milhar.

## 0.9.21 — 2026.12.28

- Imagens e painel de compartilhamento redesenhados em proporção vertical de `430px` (paletas claras/escuras suaves, sem bordas em meia-lua, emblema sem anéis, ordem `01`→`09`, máx. 9 imagens e exportação PNG `2.5×`).
- Adicionada a visão em grade (`440px` de altura uniforme, esmaecimento inferior, rodapé fixo e reordenação por arrastar e soltar). As abas superiores apenas navegam entre páginas e o rodapé dinâmico `melete-skill` acompanha sempre a última imagem visível.
- Corrigido o gráfico de cristas de 12 meses em `02 · Espaço de Memória`, com etapas verticais numeradas e grade sem lacunas. `06 · Carta da IA` mantém texto integral, destaques de presentes (`① / ②`), cursor final e SVGs sem nomes de modelo.
- `07 · Autorretrato` renderiza esculturas PNG transparentes `2×` claras e escuras a partir de `.mesh.gz`, com todas as placas e até 4 fichas. `08 · Revisão Livre` se estende em coluna única (até 15 cartões e aviso não médico) e `09 · Novo Mundo` adota microcartões.
- Título duplicado removido no Espaço de Memória com estatísticas locais reais, retorno à linha do tempo vertical sem raia de 12 meses nem barra de ações, e dicas flutuantes instantâneas no `?` de estatísticas estendidas.
- Revisão Livre passa ao primeiro lote com controle adaptativo AIMD sobre resumo anonimizado e hipóteses de humor/saúde com aviso médico; corrigidas sobrescrita de tickets no modo sequencial e tentativas lentas de `503`.

## 0.9.19 — 2026.12.28

- Corrigidos fundos cortados e deslocamento nos modais do Espaço de Memória e na gaveta de detalhes (e no painel Compartilhar) usando portais no body, bloqueio de rolagem, fechamento por Esc e restauração de foco.
- Linhas principais atualizadas para um cronograma colorido de 12 meses com cartões de marcos horizontais clicáveis, sincronizados com a imagem de compartilhamento e o HTML offline.
- Círculos verticais sobrepostos no índice da carta substituídos por barra horizontal de 2px e cápsulas numeradas (`1..N`).
- Adicionadas 10 animações aleatórias suaves ao ponteiro de presentes com transição contínua e respeito a `prefers-reduced-motion`.

## 0.9.18 — 2026.12.27

- Removidos os anéis duplos externos do emblema, reajustado para `viewBox="104 158 1000 1000"`, tamanhos equilibrados na interface e HTML offline, e `icon-180.png` regenerado.
- Ícones da barra lateral do Magpie (`page/icon.svg`, `ui/icon.svg`) atualizados para a nova silhueta sem anéis.
- Licença do código autoral atualizada de MITNC-1.0 para MITNC-1.1 (`LicenseRef-MITNC-1.1`). Contribuições Apache-2.0 e Lens CC BY 4.0 permanecem inalteradas.

## 0.9.17 — 2026.12.25

- Fixed an issue where the top-right close button (`✕`) in the Share panel could not be clicked on desktop: added top frame clearance (`--dsh-frame-top-clearance`) and `-webkit-app-region: no-drag` to the right sidebar and tab bar, enlarged and darkened the close button target, and stopped Escape event propagation.

## 0.9.16 — 2026.12.25

- Aligned backend parity with DSH: added `normalizeExtraStats` to `lib/free-review.mjs`, and updated `lib/review.mjs` with the 15-card Free Review ceiling guardrail and `extraStats` prompt guidance.

## 0.9.15 — 2026.12.25

- O cartão 06 (Carta da IA) agora exibe o texto completo, P.S. com cursor vertical, cabeçalho de presentes, ponteiro arredondado e cartões numerados.
- O cartão 07 (Autorretrato) exibe agora o mural de placas e até 4 cartões inferiores juntos; o cartão 04 adiciona um cartão-marcador de citação.
- Removido o alternador Compacto/Completo nas opções avançadas e adicionados o estilo de 3 passos e barra de filtros fixa em Seu Novo Mundo.

## 0.9.14 — 2026.12.25

- Adicionada barra de estatísticas locais em 01 Espaço de memória com dicas ao passar o mouse.
- Adicionados selos de origem e painel lateral «Details →» nos cartões de Seu Novo Mundo.
- Imagens compartilhadas aprimoradas com selo AI Debrief, faixa opcional de estimativa na capa, selos de ritmo na memória e limite de 4 cartões no autorretrato.

## 0.9.13 — 2026.12.25

- Ordem padrão do compartilhamento alinhada aos capítulos do plugin (Carta da IA → Autorretrato → Revisão livre → Seu Novo Mundo).
- Adicionado cabeçalho e um pequeno ícone de ponteiro na seção de presentes da carta da IA.
- Rótulos de Seu Novo Mundo refinados para «Scenario», «How to use» e «Effect».

## 0.9.12 — 2026.12.25

- Capacidade ampliada na Revisão livre: orientação de até 15 cartões quando houver evidência real (limite, não cota) e até 5 cartões na vertical por imagem longa sem quebrar o layout.
- Adicionado o esquema JSON aberto `extraStats` com selos `Local` / `AI Estimate`, dica de método ao passar o mouse no plugin e visualização limpa nas imagens compartilhadas.

## 0.9.11 — 2026.12.25

- Painel de compartilhamento: título simplificado, subtítulo redundante removido e estilo de botão principal adicionado para salvar as imagens.
- Acabamento visual e texto: adicionado cursor vertical discreto ao final do P.S. da carta da IA, borda esquerda das notas de presente ajustada e rótulos mais naturais.

## 0.9.10 — 2026.12.24 · Mneme Pro

- Acabamento visual e limpeza: removida a linha residual no convite de `03 · Carta da IA` e 3 blocos CSS sem uso; corrigidos 10 defeitos de canto em meia-lua (borda esquerda grossa sobre canto arredondado) na interface, cartões de compartilhamento, citações do modal e HTML offline.

## 0.9.9 — 2026.12.24 · Mneme Pro

- Reduzimos o ruído visual no leitor de revisão: removemos a linha extra em `03 · Carta da IA` e os separadores excedentes nos subtítulos; ocultamos os avisos de resumo e cobertura na capa (clicar no cartão ainda abre o resumo); corrigimos a borda sobrando no rótulo de dimensão e demos estilo de cartão suave a `Como isso aconteceu`.

## 0.9.8 — 2026.12.24 · Mneme Pro

- As proporções do emblema Melete foram harmonizadas na interface, nos cartões de compartilhamento e no HTML offline: o emblema do cabeçalho agora preenche `72px` (`52px` em telas estreitas) em vez de `44px` dentro de `76px`, a capa vai de `46px` para `54px`, o rodapé de compartilhamento de `54px` para `48px` e o cabeçalho HTML de `38px` para `46px`.

## 0.9.7 — 2026.12.24 · Mneme Pro

- O emblema da Melete foi refinado com um master vetorial limpo (anéis duplos estritamente concêntricos, curvas Bézier suaves e `currentColor` transparente com adaptação claro/escuro), atualizando `icon-180.png`, a interface do plugin e a exportação HTML offline, removendo serrilhados e reduzindo ~20 KB no SVG incorporado.

## 0.9.6 — 2026.12.24 · Mneme Pro

- Novo emblema da Melete (silhueta monocromática de perfil inspirada na escultura CC0 *Female Figure with Crane and Squirrel*), sincronizado na interface, no `icon-180.png` transparente, na capa de compartilhamento e no HTML offline.
- Os registros agora abrem em `01 Espaço de memória` (com retorno automático para `02 Colaboração` quando não houver dados).
- Limites do Espaço de memória ampliados para 4 linhas principais (até 8 etapas), 8 gavetas, 10 fragmentos e 6 pendências.
- Gavetas e fragmentos agora usam cartões clicáveis de altura uniforme com modal de detalhes.
- Removidas bordas grossas laterais em cartões arredondados, corrigido estouro do cabeçalho no HTML estreito e unificada a base da revisão livre com 4 acentos discretos.

## 0.9.5 — 2026.12.23 · Mneme Pro

- Os registros agora têm cinco etapas. O Espaço de memória reúne linhas principais, projetos paralelos, notas e pendências com opções locais para fixar, ocultar e anotar.
- Os cartões de colaboração dão o julgamento primeiro e abrem as fontes e a análise. Quando há evidência suficiente, os dados existentes preenchem o espaço livre sem outra chamada ao modelo.
- A carta da IA pode usar a revisão completa ou os registros públicos. A área lateral traz notas de citações e presentes desenhados que acompanham os temas claro e escuro.
- O autorretrato reúne uma escultura em nuvem de pontos, legendas breves e um dossiê sobre julgamentos, mecanismos, sugestões e limites. A revisão livre acompanha a paleta ativa.
- As séries para compartilhar têm até nove imagens e o HTML offline tem cinco etapas estáticas. A exportação pública filtra memórias privadas quando a auto-observação está desativada. Os nove README refletem esta edição.

## 0.9.0 — 2026.12.21 · Prisma Max

- Com material suficiente, a reflexão livre costuma ter 6 a 9 cartões no modo equilibrado e 8 a 12 no avançado. As colunas se ajustam à altura real ao expandir, filtrar ou redimensionar.
- Novo espaço independente de Autorretrato (fora da cota comum): sorteia 2 direções criativas reduzindo repetições recentes, aceita vinheta SVG estática segura, recado copiável manualmente (nunca reinjetado automaticamente) e colofão verificado do modelo ocultável no compartilhamento.
- Novo espaço independente de Bilhete (0–1 por edição) sobre um momento concreto com citação expansível.
- Corrigidos o alinhamento do colofão, aspas e assinaturas duplicadas, e sincronizados os rótulos de versão.

## 0.7.1 — 2026.12.21 · Prisma Max

- A seção “Mais” da página inicial começa recolhida. Abra-a para selecionar o modo de reflexão livre com dois botões arredondados. Sua escolha é salva automaticamente.
- As quatro abas principais mantêm a posição ao trocar de página. A seleção de data e o botão de compartilhar e exportar ficam na mesma barra e passam para a linha seguinte em painéis estreitos.

## 0.7.0 — 2026.12.21 · Prisma Max

- Corrigida a exportação PNG que unia várias páginas em tiras muito longas: agora cada página é salva como um PNG separado e nítido.
- Adicionados 9 novos artefatos oficiais ao caleidoscópio (rótulo de ingredientes, recorte/furo, aplauso emprestado SOLO, créditos, dominó, dicionário volvelle, eco, poema apagado e mapa do tempo) com estilo editorial claro/escuro e HTML sem JS.
- Simplificado «Mais» na tela inicial (sem submenu «Avançado») e adicionado modo de criação livre: Equilibrado (~25%) ou Destaque (~25–50%).
- Prioridade a momentos contraintuitivos com evidências, avisos honestos quando não há continuação e validação de qualidade SVG.

## 0.6.0 — 2026.12.20 · Prisma Max

- Mudança importante: ao remover caminhos de layout antigos, a edição sobe de Pro para **`Melete 2026.12.20 · Prisma Max`**. Arquivos antigos não são apagados automaticamente; exporte para HTML ou PNG antes de atualizar se quiser preservar o layout anterior.
- Cartões de compartilhamento em 3 camadas: quando há `shareMoment`, o `eventTitle` redundante é omitido (Título → Conclusão → Citação).
- Rótulos diretos para citações (9 idiomas) e correção da quebra vertical do botão «Expandir» no aviso de privacidade.

## 0.5.1 — 2026.12.20 · Prisma Pro

- Envelope de auto-observação: adiciona o aviso discreto «Clique para abrir» com leve reação no selo quando há carta disponível e remove o botão redundante «New World ↗» no topo.
- Ritmo de leitura e vozes por domínio: limita a exibição inicial a 4 cartões por domínio com arquivo completo recolhível; os filtros de direção alcançam também o arquivo e os selos exibem a forma da dimensão. Troca o molde fixo de títulos por frases variadas, permite observações francas pontuais em H e ao abrir I, leva o domínio A para uma auditoria direta sem jargão (modelo revisor nos detalhes expandidos) e diferencia os rótulos laterais por domínio.
- Correções e variedade na Reflexão livre: corrige a sobreposição vertical (`box-sizing: border-box` e remoção de `height: 100%`), equilibra linhas de 12 colunas, empilha cartões viráveis em Grid evitando cortes, estabiliza chaves ao filtrar, reduz o menu do prompt para 4–6 cartões e adiciona diagramas `flow` com layout automático.
- Limpeza dos README: simplifica a nota de idioma para nove idiomas sem destacar um em específico.

## 0.5.0 — 2026.12.20 · Prisma Pro

- Reflexão livre atualizada para o **caleidoscópio interativo Prisma Pro**: tom direto de parceiro, cartão inicial de gosto e decisões, e layout aleatório salvo entre 3 estilos (Editorial / Bento / Masonry). Inclui mapa mental, medidores, antes/depois, cartão giratório, espectro, matriz de pontos, divisão, lista, linha do tempo, citação e diagramas SVG estáticos filtrados.
- Capa enxuta com 10 estruturas de foco único e resumo de 2–3 frases recolhido por padrão.
- Versão única com eventos e citações curtas dos três domínios públicos (H/A/S), sem Auto-observação; mantida na exportação com aviso transparente.
- **Ativar reflexão livre por IA** movido para **Configurações** com nota `i` de privacidade; HTML offline e PNG exibem infográficos estáticos expandidos (máx. 4 páginas). Compatível com `blocks` anterior.

## 0.4.0 — 2026.12.20

- Adicionada a página «Reflexão livre» após a carta pessoal, gerada na mesma execução preservando o isolamento entre DSH e Codex, com cartão opcional com base real (ativa por padrão, desativável em Mais → Avançado, sem página vazia).
- Atualizados os cartões de compartilhamento e o HTML offline: título «Eu e a IA…» com a data original preservada ao reexportar, Reflexão livre a partir da página 2 (até 4 páginas) antes dos cartões padrão e um único rodapé melete-skill ao final (com link para o GitHub no HTML).
- A reflexão livre é exportada na íntegra quando cabe. Acima de quatro páginas, são priorizados os parágrafos completos escolhidos pela IA. O HTML inclui a auto-observação por padrão. Ao desativá-la, fica a reflexão livre baseada em cartões públicos.
- Mudança de licença e avisos: o código próprio do Melete passou de Apache-2.0 para MITNC-1.0 (licença personalizada de código disponível); contribuições externas prévias e versões anteriores mantêm Apache-2.0, o guia segue em CC BY 4.0 e o NOTICE foi atualizado com atribuições de React (MIT) e fotos de fundo.

## 0.3.8 — 2026.12.20

- Imagens longas compartilhadas não repetem mais o título do evento em cards de título duplo, a numeração interna não sobrepõe o emblema do sol/lua e exportações muito altas são divididas com segurança. O HTML detalhado offline preserva quebras de parágrafo e traduz os títulos de domínio nos 9 idiomas. Ao selecionar inglês, as notas de atualização nas definições aparecem apenas em inglês.

## 0.3.7 — 2026.12.20 · 明辨 Plus

- Na página inicial, Iniciar e Mais têm a mesma largura. Abrir Mais mantém o botão no lugar. Os seletores de data e modelo cabem em barras laterais estreitas. Nos relatórios HTML offline, títulos longos e abas quebram linhas em telas pequenas. A navegação não cobre mais o título da seção de destino.

## 0.3.6 — 2026.12.16 · 明辨 Plus

Fazendo hora extra, vi que RonnyHe mencionou que resumiria o uso de IA deste ano; entrei em pânico por um instante e percebi que preciso acelerar meu lançamento. Não dá mais para continuar polindo.

- O «明辨 Plus» completa títulos duplos, estado de progresso, área de configurações, cartões de método, verificação e a regra de publicação. Veja a explicação completa em chinês e inglês no CHANGELOG.

## 0.3.5 — 2026.12.16

- Os cartões de observação agora apresentam um juízo fundamentado, seguido da frase original sobre o acontecimento e da análise. As revisões guardadas e as exportações preservam os dois títulos.

## 0.3.4 — 2026.12.15

- Corrige o botão «Ver diálogo original e contexto» nas evidências do cartão para abrir o trecho correspondente e restaura os estilos ausentes de links de citação e do paginador nas versões públicas.

## 0.3.3 — 2026.12.15

- Os cartões de revisão agora começam por um julgamento claro, não pelo resumo do evento; o evento concreto virou a primeira frase do texto. O cartão se abre no próprio lugar e mostra por que acontece, as evidências e os detalhes. Saem o painel lateral, a contagem de fontes, «Conferir» e o ornamento lateral em meia-lua.
- A página inicial retira o título «Vozes» para os cartões começarem mais acima; «Ferramentas e ambiente» fica logo antes do escopo.
- Os rótulos e critérios de direção foram reescritos em linguagem simples («O que sustenta o julgamento» / «Outra explicação»). As instruções pedem uma posição imparcial, mas uma conclusão explícita quando a evidência basta, e chamar a IA pelo termo habitual do idioma de saída, sem «isso» para se referir a ela.
- A tela de espera atualiza a cada 0,4 s, distingue verificação de leitura, mostra a fase atual do agente de origem e o estado de cada fonte, e indica organização, síntese, polimento e salvamento.
- A seção Vozes da página inicial agora mistura cartões de IA e de amigos quase por igual. O subtítulo e o formulário de adicionar cartão foram removidos, e em telas largas os cartões ocupam toda a altura disponível.
- As cápsulas de período e de modelo agora têm a mesma largura, as bússolas das oito civilizações ganharam mais detalhes, e no DSH voltou a ser possível mover a janela arrastando a área superior do título.
- Mostra o progresso de leitura enquanto os registros locais são lidos. A contagem é feita no próprio computador e não adiciona chamadas ao modelo.
- Os provedores de plugin autenticados do `plugin-providers.json` do Magpie agora são mesclados com `providers.json` na lista de provedores de resumo.

## 0.3.2 — 2026.12.12

- Depois de interromper uma revisão, o painel acompanha corretamente o progresso da próxima revisão iniciada.
- Agora é possível interromper uma análise em andamento sem salvar resultados parciais e reiniciar imediatamente. Em caso de falha, detalhes seguros de diagnóstico (etapa, status HTTP ou código de erro) aparecem sob a mensagem.
- Na página inicial, as figuras viram-se e continuam a fugir quando o ponteiro as segue. Depois regressam devagar ao lugar.
- Agradecemos a @Clever530 pela implementação original e pelos testes de interrupção e diagnóstico.

## 0.3.1 — 2026.12.10

- As referências são conferidas com o texto original antes de salvar. Se o registro de alterações não estiver disponível no idioma escolhido, ele aparece em inglês.
- Garante que a pasta de exportações exista antes de abri-la e recorre à própria pasta caso o arquivo alvo não exista mais.
- Adiciona suporte completo ao coreano (`한국어`) na interface, barra lateral (`복기`), prompts, catálogo de 16 métodos, exportação HTML interativa offline e todas as 62 entradas de Vozes.
- Adiciona histórico de alterações em 9 idiomas (`CHANGELOG.md` + `changelog/<lang>.md`), alternando automaticamente conforme o idioma ativo com fallback para inglês.
- Suaviza a órbita do Sol e da Lua em um arco contínuo com fade no horizonte, eliminando saltos ao meio-dia/meia-noite e cortes bruscos às 6:00/18:00.
- Acelera a geração com referências curtas em memória (`[E01]` + verificação por âncora curta, retrocompatível), prefixo compartilhado nos três domínios públicos para Prefix Cache (mantendo Auto-observação estritamente isolada) e cache local incremental de sessões.

## 0.3.0 — 2026.12.09 Kairos Pro

- Simplifica a tela inicial com Cápsula do Tempo, Cápsula de Modelo e a transição «Entrar no espaço-tempo» com oito mostradores.
- Unifica compartilhamento e exportação de HTML interativo detalhado e corrige a abertura de pastas no Windows, macOS e Linux.
