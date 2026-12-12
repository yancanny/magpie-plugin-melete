# Histórico de alterações
## [Unreleased]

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
