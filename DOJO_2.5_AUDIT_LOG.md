# DOJO 2.5 — Registro de auditoria e execução

## Rodada 1 — Infraestrutura, PWA e segurança

**Branch:** `dojo-2.5-dev`  
**Base congelada:** `Versao-2.0` em `1e34f7a15cc6acda95b2197e6a978882505c3212`.  
**Status:** alterações implementadas na branch de desenvolvimento; validação automatizada pendente do GitHub Actions.

### Evidências da auditoria

- Projeto Supabase consultado em 14/12/2026: status `ACTIVE_HEALTHY`, PostgreSQL 17.11.
- Tabela `public.dojo_profiles` contém as colunas de hábitos, checks, diário, objetivos, revisões, frases, lembretes, revisão otimista e missões diárias.
- Políticas RLS de SELECT, INSERT e UPDATE da tabela de perfil restringem operações ao próprio `auth.uid() = user_id`.
- A tabela interna `dojo_schema_migrations` tem RLS habilitado sem políticas e sem privilégios de SELECT para `anon` ou `authenticated`; mantida privada, sem alteração de banco.
- Edge Function `delete-account` ativa, versão 2, com `verify_jwt=true`.
- Security Advisor: proteção contra senhas comprometidas desativada (WARN); RLS sem política na tabela interna de migrações (INFO).
- Advisors de performance e saúde não retornaram alertas.
- O histórico real de migrations contém `dojo_2_0_profile_sync_security` e `dojo_daily_missions`.

### Alterações feitas nesta rodada

1. `sw.js`
   - Cache versionado para `dojo-cache-v2-8`.
   - Cache restrito à lista de arquivos estáticos do próprio aplicativo.
   - Não intercepta nem armazena respostas cross-origin, APIs, autenticação ou dados de perfil.
   - Fallback offline para navegação usa apenas o shell público `index.html`.
   - Limpeza remove somente caches antigos com prefixo `dojo-cache-`, preservando caches de outros aplicativos na mesma origem.

2. `app.js`
   - Dependência `@supabase/supabase-js` fixada em `2.120.0` em vez de importar a versão principal flutuante.
   - A versão 2.120.0 foi identificada como a versão estável mais recente consultada em 14/12/2026. Validar o fluxo completo de login e sincronização no CI e no beta.

3. `supabase/functions/delete-account/index.ts`
   - CORS deixa de aceitar qualquer origem.
   - Allowlist inclui o host esperado do GitHub Pages do repositório e origens locais de desenvolvimento.
   - Requisições com origem não autorizada são rejeitadas.
   - JWT continua sendo validado com `auth.getUser(accessToken)`; a chave service role permanece exclusivamente no servidor.
   - Import da biblioteca Supabase da função fixado em `2.120.0`.
   - Erros internos não são expostos ao usuário.

4. `tests/dojo.test.js`
   - Testes estáticos adicionados para versão fixada do SDK, escopo de cache do service worker e controles de origem/autenticação da função de exclusão.

5. `.github/workflows/validate.yml`
   - CI agora executa também na branch `dojo-2.5-dev` e em pull requests direcionados a ela.
   - Ambiente Node.js atualizado para 22.
   - Valida sintaxe dos módulos JavaScript e executa `npm test`.

### Itens que não foram alterados

- Nenhuma migração SQL executada.
- Nenhuma tabela ou dado de usuário alterado.
- Nenhuma configuração global de Auth alterada.
- Edge Function não foi republicada no projeto de produção.
- `Versao-2.0` e GitHub Pages de produção não foram alterados.
- Nenhum pagamento, paywall ou bloqueio Plus implementado.

### Risco / ação pendente

- A proteção contra senhas vazadas depende do plano Supabase Pro ou superior, conforme documentação oficial consultada. Não é uma alteração de SQL e não deve ser simulada no código. Confirmar disponibilidade no painel antes de habilitar.
- O CORS restrito precisa ser testado no endereço efetivo publicado e em localhost. Não republicar a função até confirmar que o origin de produção é exatamente o permitido.
- A atualização do service worker precisa ser testada em Android e desktop, online e offline.
- A nova branch deve passar no GitHub Actions antes de prosseguir com integração e novas funcionalidades.

## Próxima rodada

1. Aguardar e inspecionar o workflow desta branch.
2. Corrigir qualquer falha de CI.
3. Implementar validação robusta de backup em módulo isolado, com testes para JSON malformado, estrutura inválida, tipos, limites e versões anteriores.
4. Testar e fortalecer o fluxo de sincronização e conflito sem alterar dados reais.
5. Só então avançar para objetivos com etapas, prioridades e prazos, Pomodoro configurável, linha do tempo, relatórios e internacionalização.


### Segunda alteração desta rodada — validação de backup

6. `backup.js`
   - Novo módulo puro de validação e normalização de backups.
   - Aceita os formatos legados 1, 2 e 3, além de arquivos sem `formatVersion` que já eram aceitos pelo aplicativo.
   - Valida tipos e limites de hábitos, marcações, diário, metas, revisões, missões, frases pessoais e lembretes.
   - Verifica datas reais (não apenas o padrão textual), horários e estados das missões.
   - Normaliza campos opcionais ausentes sem descartar dados extras de futuras extensões.
   - Não grava nada no armazenamento; a interface só altera os dados depois da validação e da confirmação do usuário.

7. `app.js`
   - Restauração passa a chamar `validateBackup` antes de modificar o estado da aplicação.
   - Mantido o limite de 10 MB e a confirmação explícita de substituição.

8. `sw.js`
   - Novo módulo `backup.js` incluído no shell estático do PWA.

9. `tests/dojo.test.js`
   - Testes de compatibilidade com backup antigo, backup atual com missão arquivada e rejeição de dados malformados, datas impossíveis, estados inválidos e frases acima do limite.

### CI após a validação de backup

- Workflow: `DOJO validation`.
- Branch: `dojo-2.5-dev`.
- Commit validado: `dd13a96ef5c89cdf6b1e447b3c21e9b2c9362f7b`.
- Resultado: **success**.
- Verificação de sintaxe JavaScript: aprovada.
- Testes automatizados: 16 testes aprovados (13 anteriores + 3 de backup).
- Uma execução intermediária falhou porque ainda testava a localização antiga da validação; o teste foi atualizado para verificar o novo módulo e a execução subsequente passou.

### Próxima etapa

- Expandir o modelo de metas com etapas, prioridade e prazo, mantendo compatibilidade com metas antigas.
- Depois integrar Pomodoro configurável e registro de sessões, linha do tempo e relatórios.


## Rodada 2 — Metas, foco, evolução e relatórios

### Alterações implementadas na branch

1. `goals.js`
   - Novo modelo de metas com prioridade baixa/normal/alta, prazo opcional e etapas.
   - Compatibilidade automática com metas antigas (prioridade normal, sem prazo e sem etapas).
   - Progresso das etapas calculado sem mutar o registro original.
   - Datas de conclusão registradas para metas e etapas, permitindo histórico.

2. `index.html`, `app.js` e `styles.css`
   - Formulário de metas ampliado com prioridade, prazo e etapas.
   - Exibição de progresso, prioridade, prazo e checkboxes por etapa.
   - Pomodoro configurável em 5, 10, 15 e 25 minutos.
   - Seletor bloqueado durante a sessão; reiniciar não cria registro falso.
   - Sessões concluídas aparecem no histórico de foco.

3. `focus.js`
   - Modelo puro para validar sessões concluídas e resumir minutos de foco.
   - Durações permitidas: 5, 10, 15 e 25 minutos.

4. `timeline.js`
   - Linha do tempo derivada de hábitos, diário, revisões, metas, etapas, missões e sessões de foco.
   - Resumos individuais dos últimos 7 e 30 dias.
   - Sem rankings, comparação ou compartilhamento de dados entre contas.

5. `app.js`, backup e sincronização
   - Sessões de foco adicionadas ao armazenamento local e ao payload do perfil.
   - Backup atualizado para formato 4; formatos anteriores continuam aceitos.
   - Restauração valida e normaliza metas e sessões de foco antes de alterar o estado.

6. `index.html`, `styles.css` e `sw.js`
   - Nova tela Evolução e navegação correspondente.
   - Cache PWA atualizado para `dojo-cache-v2-9`.
   - Cache lido apenas dentro do cache próprio do DOJO; módulo `timeline.js` incluído.

7. Documentação
   - README atualizado para a linha 2.5.
   - Criado `TEST_PLAN_2.5.md`.
   - `package.json` atualizado para versão 2.5.0 na branch de desenvolvimento.

### Migration Supabase aplicada

- Migration: `dojo_focus_sessions`.
- Coluna: `public.dojo_profiles.focus_sessions`.
- Tipo: `jsonb not null default '[]'::jsonb`.
- Registro customizado: versão 6 em `public.dojo_schema_migrations`.
- Verificação direta confirmou a coluna e o registro de versão 6.
- Migration aditiva; nenhum dado existente foi removido ou reescrito.
- RLS existente da tabela de perfil continua protegendo a coluna nova.

### CI

- Workflow: `DOJO validation`.
- Commit de código validado: `69fdfbd2a3fe89ca5117eac7ecc372bef32624df`.
- Resultado: **success**.
- Sintaxe JavaScript: aprovada.
- Testes automatizados: **22 aprovados, 0 falhas**.

### Pendências após esta rodada

- Testes funcionais no navegador e Android, incluindo tempo real de Pomodoro e persistência de sessões entre aparelhos.
- Teste de conflito offline simultâneo com a nova coluna.
- Confirmar o domínio exato do GitHub Pages e testar CORS.
- Republicar a Edge Function somente após confirmar o domínio permitido.
- Verificar disponibilidade da proteção contra senhas vazadas no plano Supabase.
- Internacionalização e catálogo arquitetural do Plus ainda não implementados.
- Revisão jurídica e teste beta fechado permanecem pendentes.


### Preparação de Plus e internacionalização

- Criados `DOJO_PLUS_ARCHITECTURE.md` e `I18N_ROADMAP.md` nesta branch de desenvolvimento.
- O Plus permanece apenas documentado; não há billing, entitlements ativos, paywall ou bloqueio.
- Internacionalização permanece planejada; nenhuma tradução parcial foi ativada.
- O README aponta para os dois documentos.

### Nota de controle de branches

Dois documentos de planejamento foram inicialmente gravados na branch padrão `main` por omissão do parâmetro de branch. Foram removidos imediatamente por commits de reversão; os arquivos finais existem somente em `dojo-2.5-dev`. Nenhum arquivo de aplicação foi alterado em `main`. A branch de publicação `Versao-2.0` não foi modificada nesta operação.


### CI ampliado

O workflow também passou a executar `node --check` explicitamente em `backup.js`, `goals.js`, `focus.js` e `timeline.js`, além dos módulos já verificados. Naquele commit, a suíte `npm test` continha 22 casos automatizados; as ampliações posteriores estão registradas abaixo.


### Edge Function de exclusão — implantação controlada

- O endereço de produção confirmado em contexto anterior é `https://ricardodinho22-ctrl.github.io/Dojo-o-caminho-da-coer-ncia-/`; o origin permitido é `https://ricardodinho22-ctrl.github.io`.
- A versão revisada de `delete-account` foi implantada no Supabase conectado.
- Verificação posterior confirmou estado `ACTIVE`, versão 4 e `verify_jwt=true`.
- O código valida o JWT, só apaga o usuário autenticado, não expõe detalhes internos de erro e rejeita origins fora da allowlist.
- **Ainda não foi feito teste funcional de preflight CORS nem exclusão com conta descartável.** A implantação foi confirmada, mas o fluxo real no navegador permanece pendente de teste.


### Auditoria adicional de integridade — migração de sessões e backups

- Foi identificada uma condição de risco para snapshots locais antigos sem o campo `focusSessions`: eles poderiam enviar `[]` e substituir histórico já salvo na nuvem.
- A migração agora usa a função pura `preserveLegacyFocusSessions`: snapshots legados herdam o histórico remoto; snapshots que já possuem o campo mantêm seu histórico local.
- A presença do campo não é marcada como verdadeira por um salvamento genérico. Ela passa a ser verdadeira ao carregar a nuvem, importar backup ou concluir uma sessão de foco.
- Foi incluído teste comportamental da função de migração e o teste de sincronização foi ajustado para verificar o uso do helper.
- A validação de backup passou a rejeitar timestamps inválidos de conclusão de metas e etapas, mantendo compatibilidade quando esses campos opcionais estão ausentes.
- A suíte contém agora 26 casos declarados. A consulta ao GitHub não retornou uma execução de Actions nem status de checks para os commits mais recentes; portanto, **não há confirmação de CI executado após essas alterações**.
- A branch `Versao-2.0` continua sem alterações; não houve publicação da versão 2.5 nem alteração adicional de dados no Supabase nesta etapa.


### Barreira de sincronização durante a hidratação inicial

- Uma segunda condição de corrida foi identificada: um salvamento local podia agendar `cloudSave()` antes de `loadCloud()` concluir a leitura do perfil remoto.
- Foi introduzido o estado `cloudReady`. Escritas na nuvem ficam bloqueadas até que o perfil remoto seja carregado e o snapshot local pendente seja reconciliado; em perfil novo, a barreira é liberada somente após a consulta confirmar que não existe perfil.
- A barreira é redefinida ao iniciar conexão, trocar de usuário e encerrar sessão. Em falha de leitura, ela permanece fechada.
- Foi adicionado um teste estático para verificar a barreira e a ordem de liberação.
- A suíte declara 26 testes. GitHub não retornou runs nem status de checks para o commit atual; execução de CI ainda não confirmada.


### Proteção contra edições durante o carregamento remoto

- Foi fechada uma janela adicional: um usuário podia editar o DOJO enquanto a primeira leitura da nuvem estava em andamento. A alteração local poderia ser confundida com um snapshot offline antigo.
- `loadCloud()` agora captura o estado de sincronização pendente e um snapshot local antes da consulta.
- Se uma edição nova for detectada durante a consulta, o DOJO não substitui os dados locais nem envia automaticamente uma versão. Ele abre o fluxo explícito de conflito entre aparelho e nuvem.
- Quando a hidratação remota normal termina sem edição concorrente, a chave de sincronização pendente antiga é removida.
- Foi adicionado teste estático para verificar captura do estado inicial, detecção de edição durante a leitura e abertura do conflito.
- A suíte declara 27 testes. O GitHub continua sem retornar runs ou status de checks para os commits recentes; CI posterior não confirmado.


### Sessão de foco concluída durante a hidratação inicial

- A auditoria considerou também a possibilidade de o usuário concluir uma sessão de foco enquanto o perfil remoto ainda está sendo carregado.
- Para snapshots legados, a migração agora combina o histórico remoto com sessões novas concluídas durante a espera, eliminando duplicatas por identificador.
- O estado de presença do campo local não é marcado prematuramente antes de a hidratação inicial terminar.
- O teste comportamental cobre a combinação e a deduplicação dos históricos.
- A suíte continua com 27 testes declarados; execução de CI após as alterações ainda não confirmada.


## Rodada de auditoria — 25/12/2026

### Referência e controle de versão
- A referência `Versao-2.0` foi consultada como base atual; seu commit identificado foi `13cb57ba586f0d3da8d423550a4fc49ea7678a06`.
- Foi criada a branch isolada `dojo-2.5-release-candidate` a partir dessa referência. Nenhum arquivo da branch de produção foi alterado nesta rodada.
- A branch histórica `dojo-2.5-dev` está seis commits atrás de `Versao-2.0` segundo a comparação do GitHub. Ela foi preservada, sem reset ou exclusão.
- O documento `DOJO_2.5_MASTER_PLAN.md` passa a centralizar fases, critérios de aceite, bloqueios e dependências do responsável.

### CI confirmado
- Workflow `DOJO validation`, execução #126, commit `13cb57ba586f0d3da8d423550a4fc49ea7678a06`.
- Resultado: **success**.
- Sintaxe JavaScript: aprovada.
- Testes automatizados: **28 aprovados, 0 falhas**.
- O aviso de depreciação do runtime Node 20 das actions foi observado nos logs; o workflow declara Node.js 22 para o projeto. Avaliar atualização futura das actions, sem misturar essa manutenção com a liberação funcional.

### Supabase — verificação bloqueada
- `get_project` retornou o projeto `rhqfrsaiooddrudhbhum` como `ACTIVE_HEALTHY`, PostgreSQL 17.11.
- `list_edge_functions` confirmou `delete-account` ativa, versão 4, `verify_jwt=true`.
- `list_migrations` e uma consulta SQL somente de leitura falharam com `password authentication failed for user postgres`.
- `get_issues` retornou verificações indisponíveis/hibernação para outro identificador interno; não é evidência de ausência de problemas.
- Nenhuma migration, política, grant, configuração de Auth ou dado foi alterado nesta rodada. A auditoria de schema/RLS fica **bloqueada**, até restabelecer a conexão administrativa e confirmar o projeto correto.

### Observações de código para revisão posterior
- A sincronização usa atualização condicional pela coluna `revision`, detecta retorno sem linha e abre conflito explícito; também impede gravação antes de terminar a hidratação inicial. Os testes atuais verificam parte dessas barreiras por inspeção estática, mas ainda falta teste integrado concorrente com duas sessões reais.
- Conteúdo de diário, hábitos, metas e timeline passa por `esc()` em pontos de inserção HTML inspecionados. Completar revisão de todos os templates dinâmicos e validação de dados carregados da nuvem.
- `timeline.js` valida datas por formato textual em alguns caminhos; avaliar validação de calendário real e dados malformados antes de ampliar os relatórios.
- `privacy.html` e `terms.html` identificam-se como minutas e exigem responsável, canal de suporte/privacidade e revisão jurídica antes do beta público.

### Próximas ações
1. Revalidar conexão administrativa Supabase e schema/RLS sem fazer alterações.
2. Revisar integralmente fluxo de sync e testes de concorrência.
3. Revisar validação de dados remotos e datas em timeline.
4. Executar beta funcional Android/desktop e CORS com contas descartáveis.
5. Atualizar este log com evidência de cada teste, sem declarar aprovação por inferência.


### Correção de integridade da linha do tempo — 25/12/2026
- `timeline.js` agora valida datas de calendário reais (incluindo mês/dia e anos bissextos), em vez de aceitar somente o formato `YYYY-MM-DD`.
- Foi acrescentado um 29º teste automatizado para impedir que datas impossíveis apareçam em eventos ou sejam aceitas nos resumos.
- O código da branch candidata passou por `node --check` e por quatro verificações Node.js isoladas: rejeição de data impossível em evento, rejeição de data impossível no resumo, rejeição de mês fora do intervalo e aceitação de data válida.
- **A suíte completa de 29 testes ainda não tem execução de GitHub Actions confirmada** após essa alteração. A última execução CI comprovada continua sendo 28/28 no commit base `13cb57b`.
- Nenhuma alteração no Supabase ou na branch de produção.


### Proteção de sessão na resolução de conflitos — 25/12/2026
- `resolveSyncConflict()` agora captura o usuário e o cliente Supabase da operação e verifica novamente se ambos continuam atuais após cada `await` relevante.
- Se a conta, o cliente ou o conflito mudar durante a espera, a operação antiga é interrompida antes de aplicar dados remotos ao estado local da nova sessão.
- Foi acrescentado o 30º teste automatizado para verificar o guard de sessão e os quatro pontos de retorno antecipado.
- O resolvedor isolado passou por `node --check` e duas verificações Node.js (guard de identidade e quantidade de verificações pós-await).
- A execução integral dos 30 testes no GitHub Actions continua pendente; o último CI confirmado segue sendo 28/28 no commit-base `13cb57b`.
- Nenhuma mudança no banco, Edge Function ou branch de produção.


### Sanitização do histórico de foco e proteção de cloudSave — 25/12/2026
- A inspeção de `renderFocusSessions()` identificou que a duração de foco era interpolada em HTML diretamente a partir do snapshot. `normalizeFocusSessions()` agora valida data real, duração permitida e timestamps antes da renderização.
- `summarizeFocusSessions()`, `buildTimeline()` e `summarizePeriod()` passaram a desconsiderar registros de foco inválidos, evitando `NaN`, datas inválidas e conteúdo inesperado em relatórios. O registro original não é removido do estado por essa filtragem de apresentação.
- `cloudSave()` agora verifica novamente o usuário e a instância do cliente após cada `fetchLatestProfile()` usado em tratamento de conflito. Os handlers de erro também verificam usuário e cliente para não exibir estado obsoleto após troca de conta.
- Teste adicional cobre registros de foco malformados/injeção e outro cobre leituras atrasadas de conflito no cloudSave.
- GitHub Actions run #175 (commit `4837285c681ee7eac0dfa2c11141cda2460ad855`) concluiu com sucesso: **32 testes aprovados, 0 falhas**; verificação de sintaxe aprovada.
- A execução #173/174 falhou durante a construção de uma asserção de teste; a falha foi corrigida e a execução #175 passou. Não ocultar o histórico de falha intermediária.
- A branch de produção e o Supabase não foram modificados.


### Preparação de atualização PWA — 25/12/2026
- Como os arquivos estáticos são servidos por cache-first, a branch candidata teve o cache do service worker elevado de `dojo-cache-v2-10` para `dojo-cache-v2-11`, garantindo instalação de um shell candidato novo no beta.
- O service worker mantém navegação network-first, cache estático em allowlist e não armazena respostas de APIs/autenticação/outros domínios.
- GitHub Actions run #180, commit `ea2b3ebb51be3fe1218e7d95dd72e523cb24b82a`: sintaxe aprovada e 32 testes aprovados, 0 falhas.
- A comparação atual da branch candidata com `Versao-2.0` é 35 commits à frente e 0 atrás. Produção permanece intacta.


### Compatibilidade de backup e validação de arquivos arquivados — 25/12/2026
- A revisão do importador identificou que backups com missões antigas sem a propriedade opcional `closing` eram rejeitados, apesar de a ausência desse campo ser compatível com registros legados.
- A validação agora aceita `closing` ausente ou nulo e continua validando a estrutura quando o fechamento está presente.
- Chaves de missões arquivadas agora exigem uma data real antes do separador `#`, não apenas o padrão textual de data.
- Foi adicionado o 33º teste automatizado cobrindo a compatibilidade legada e a rejeição de data impossível em chave arquivada.
- O commit de código/testes é `f6f8921`; GitHub Actions run #190 concluiu com sucesso: sintaxe aprovada, 33 testes aprovados e 0 falhas.
- Nenhuma alteração em Supabase, Edge Function ou branch de produção.


### Hidratação atômica de perfil remoto — 25/12/2026
- A leitura de `loadCloud()` e da escolha explícita de versão da nuvem identificou aplicação campo a campo do perfil remoto. Um campo malformado poderia lançar exceção após parte do estado já ter sido substituída.
- Criada `normalizeCloudProfile()` em `backup.js`: constrói um snapshot completo usando o validador de backup, incluindo hábitos, marcações, diário, metas, revisões, missões, foco, frases e lembretes.
- `loadCloud()` e `resolveSyncConflict("cloud")` agora validam o registro inteiro antes de alterar o estado em memória.
- Criada `applyProfileSnapshot()`: grava o snapshot completo no armazenamento local antes de aplicar o objeto ao estado; se a gravação local falhar, o estado em memória permanece inalterado.
- Acrescentados testes para campos remotos inválidos (metas, datas de marcação e lembretes) e para a ordem validar → persistir → aplicar.
- Commit de código/testes: `5d4b1da4761c756a553e6ddce5df09953aacb79f`. GitHub Actions run #205 foi localizado, mas estava `queued` na última consulta. **Não declarar a nova suíte aprovada até o run terminar.**
- A alteração está somente na branch candidata; nenhuma alteração no Supabase ou em `Versao-2.0`.


### Resultado CI — hidratação atômica — 25/12/2026
- Após duas execuções em que o código de produção passou na sintaxe e 34/35 testes passaram, foi corrigida a asserção de ordenação do teste (não era falha na lógica de hidratação).
- GitHub Actions run #215, commit `352b7ebf95131fdf4e1e26644869d78aac1722e9`: **sintaxe aprovada; 35 testes aprovados; 0 falhas**.
- O novo teste verifica a normalização completa do perfil remoto, rejeição de campos inválidos e a ordem de validação, persistência local e aplicação em memória.
- O CI confirma testes automatizados, não substitui o teste manual de contas, aparelhos, conflito, armazenamento e restauração.


### Primeira implementação funcional DOJO Plus — 25/12/2026
- Criado o módulo de domínio plus.js com validação de rotinas, exercícios, treinos, práticas de atenção e projetos; relatórios agregados por período.
- Interface integrada à navegação: rotina de calistenia com marcação de séries, registro de práticas de meditação/respiração/mantra, projetos com etapas e relatórios 7/30/90 dias.
- Os dados Plus são armazenados localmente no snapshot por conta e incluídos no backup JSON v5; backups v1-v4 continuam aceitos e recebem Plus vazio por padrão.
- Adicionado o cache do módulo plus.js no service worker e elevado o cache para dojo-cache-v2-12.
- Migration aditiva version 7 preparada em supabase/migrations/20261225090000_dojo_plus_data.sql e schema.sql atualizado. **A migration não foi aplicada.**
- A sincronização Plus não está ativada: o perfil remoto ainda não recebe plus_data, pois é necessário validar schema/RLS e aplicar a migration em ambiente controlado. A interface avisa que dados Plus ficam no aparelho; exportação v5 permite transferência manual.
- Não foram incluídos áudios; práticas usam registro e orientação textual até existirem ativos originais/licenciados. Temporizador guiado, temporizador de descanso, vínculo direto de tarefas a metas/missões e refinamentos de relatório continuam como melhorias beta.
- Suíte CI no commit c127dacfd4b6678a290b43920c0807aa4bc8dd22: run #267 concluiu com sucesso; sintaxe aprovada e **44/44 testes aprovados, 0 falhas**.
- Após esse run foram adicionados testes adicionais para backup Plus v5, validação de unidade/exercício e relatórios 30/90 dias. A execução CI do commit mais recente ainda precisa ser consultada antes de declarar esses testes aprovados.
- Produção Versao-2.0 permanece intacta; PR #3 permanece draft e não mesclada.


### CI complementar DOJO Plus — 25/12/2026
- As primeiras execuções adicionais (#269–#279) detectaram erro de sintaxe somente no arquivo de teste plus.test.js: duas quebras de linha foram inseridas como caracteres literais \\n. A sintaxe dos módulos de produção passou; o erro estava nos testes recém-adicionados.
- O arquivo de teste foi corrigido e revalidado no commit 825533f92848c2d0c88d86048937b9191ff47078.
- GitHub Actions run #280 (push) e #281 (pull_request) concluíram com sucesso: sintaxe aprovada, **45 testes aprovados, 0 falhas**.
- Os testes Plus cobrem criação/validação de rotinas, registro de séries, práticas, projetos, relatórios 7/30/90 e backup v5 com compatibilidade legada.
- CI é validação automatizada; não substitui teste manual no Android, troca real de contas, armazenamento, sincronização, migration, acessibilidade ou CORS.
- Produção permanece intacta. PR #3 segue draft, aberta e não mesclada.



## Revisão de liberação — 25/12/2026 (continuação)

- PR #3 consultada novamente: aberta, draft, não mesclada; base `Versao-2.0`, head `dojo-2.5-release-candidate`, SHA `37213214bf3f43662f4a52a72d51c142a4105b60`. Produção permanece separada.
- GitHub Actions run #283 (pull_request) terminou com sucesso para esse SHA; passos de sintaxe e testes concluídos com sucesso. O histórico da rodada registra 45/45 testes, 0 falhas.
- A revisão do `TEST_PLAN_2.5.md` encontrou números históricos divergentes (38, 35, 32 e 45), referências antigas de cache e status desatualizados. O plano foi reescrito para refletir o estado atual e separar itens confirmados, pendentes e bloqueados.
- O workflow passa a verificar explicitamente a sintaxe de `plus.js`, além de executar `npm test`.
- README atualizado para backup v5, cache v2-12, Plus local-first e status real de publicação.
- Política de Privacidade e Termos atualizados para explicar o beta 2.5, armazenamento local Plus e ausência de cobrança. Os campos de responsável e contato permanecem placeholders deliberados; não podem ir ao público sem preenchimento e revisão jurídica.
- Supabase `get_project` e `list_projects`: projeto `rhqfrsaiooddrudhbhum` `ACTIVE_HEALTHY`, PostgreSQL 17.11.0.018. Edge Function `delete-account` ativa na versão 4, `verify_jwt=true`.
- Consultas read-only SQL e listagem de migrations continuam bloqueadas por erro PostgreSQL `28P01 password authentication failed for user postgres`. Nenhuma alteração no banco foi executada. Security Advisor não retornou por indisponibilidade/hibernação do endpoint de advisor; isso não representa aprovação.
- O usuário informou que os testes anteriores de autenticação, troca de conta e isolamento foram aprovados. Eles são considerados aprovados historicamente; permanece pendente testar a separação local dos novos dados Plus entre duas contas e repetir testes de conta apenas se alterações futuras afetarem esses fluxos.
- Não houve merge, deploy, aplicação da migration Plus v7 ou alteração na branch `Versao-2.0`.

### Bloqueios restantes antes de publicar
1. Novo CI após a inclusão de `plus.js` na checagem explícita de sintaxe.
2. Testes manuais Plus, backup/restauração, PWA/offline e Android/desktop.
3. Restabelecer SQL administrativo e validar schema/RLS/migrations; decidir manter Plus local no beta ou concluir sincronização com migration v7.
4. CORS/preflight e fluxo de exclusão com conta descartável (sem repetir a bateria de conta já aprovada, salvo necessidade).
5. Preencher responsável e contato, revisar privacidade/termos e concluir revisão jurídica.
6. Confirmar Pages, revisar diff final, aprovação explícita, merge e smoke test pós-deploy.


### Preservação dos dados Plus durante hidratação cloud — 25/12/2026
- Revisão do fluxo identificou que `normalizeCloudProfile()` devolvia Plus vazio, pois os dados Plus não são enviados ao Supabase. Ao aplicar esse snapshot, o estado em memória poderia substituir os dados Plus locais por listas vazias.
- Correção: `normalizeCloudProfile(profile, defaultHabits, localPlusData)` recebe os dados Plus locais como entrada e os preserva no snapshot normalizado; `applyProfileSnapshot()` persiste `snapshot.plusData` antes de aplicar o snapshot.
- Os caminhos de hidratação inicial e resolução de conflito que escolhe a nuvem passam explicitamente `S.plusData`; a coluna remota continua fora do payload enquanto a migration v7 não for validada/aplicada.
- Teste de regressão verifica que rotinas Plus locais sobrevivem à normalização do perfil remoto e que o app utiliza os dados Plus preservados nos dois caminhos.
- Workflow ampliado para executar `node --check plus.js` explicitamente.
- GitHub Actions run #294, commit `1f3df528fca2b22800c0739a909981cd8915e927`: sintaxe aprovada, **45/45 testes aprovados, 0 falhas**.
- Este bug foi corrigido antes de qualquer publicação. A candidata segue em draft e não mesclada. Ainda falta teste manual no aparelho com dados Plus reais, especialmente após login e resolução de conflito.


### Consolidação documental e CI — 25/12/2026
- Plano mestre, escopo, arquitetura Plus e especificação Plus foram reconciliados com a implementação real: Plus local-first no beta, sincronização futura condicionada à validação do Supabase, e recursos já implementados separados de ideias futuras.
- Run #304 (push) e #305 (pull_request) no head verificado: sucesso, sintaxe aprovada e **45/45 testes aprovados, 0 falhas**.
- `get_issues` de segurança retornou a checagem como `unavailable` por estado de hibernação reportado pelo endpoint. Não tratar como auditoria limpa.
- A contagem de commits da candidata foi removida dos documentos operacionais para evitar informação obsoleta a cada atualização; a comparação atual está na PR #3.


### Persistência Plus e falhas de armazenamento — 25/12/2026
- Identificado que handlers do Plus podiam alterar o estado e mostrar confirmação mesmo se `save()` falhasse por quota/indisponibilidade do armazenamento local.
- Criado `commitPlusMutation()`: valida o novo snapshot, persiste e só mantém a mutação se `save()` retornar sucesso; em falha ou exceção, restaura o estado Plus anterior.
- Rotinas, treinos, práticas, projetos, etapas, pausa/retomada e exclusões agora passam por `commitPlusData()`. Formulários só são limpos após gravação local bem-sucedida.
- `save()` agora grava o marcador pendente antes do snapshot e tenta restaurar o marcador anterior se a gravação falhar, evitando estado parcial de sincronização.
- Testes adicionais cobrem rollback de mutações Plus, handlers da UI e ordem/rollback do marcador de sincronização.
- GitHub Actions runs #323 (push) e #324 (pull_request) concluíram com sucesso no head `669308168e3ecc781cff3a2d463afaaf5ab4e503`: sintaxe aprovada, **48/48 testes aprovados, 0 falhas**.
- Nenhum deploy, merge ou alteração no Supabase foi realizado.
