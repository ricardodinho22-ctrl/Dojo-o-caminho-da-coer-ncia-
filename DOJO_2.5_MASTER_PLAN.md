# DOJO 2.5 — Plano Mestre de Integração e Lançamento

**Objetivo:** consolidar uma grande atualização gratuita, integrada e testada, preservando os dados e a versão estável do DOJO.
**Branch de trabalho atual:** `dojo-2.5-release-candidate`
**Base desta branch:** `Versao-2.0` no commit `13cb57ba586f0d3da8d423550a4fc49ea7678a06`.
**Produção:** permanece isolada; não publicar esta branch até a aprovação do beta e do portão final.

## Princípios inegociáveis

1. Coerência entre pensamento, palavra e ação; sem ranking, competição ou punição por falhas.
2. Desenvolver e validar em branch separada; não sobrescrever a versão estável durante o trabalho.
3. Preservar os dados existentes e manter compatibilidade com backups antigos.
4. Nenhuma migração destrutiva, exclusão de dados, alteração de Auth ou publicação de Edge Function sem necessidade comprovada e validação.
5. Nenhum pagamento, assinatura, paywall ou bloqueio Plus na versão 2.5.
6. Distinguir claramente o que foi implementado, o que passou em CI, o que foi testado manualmente e o que depende do responsável pelo projeto.
7. Uma funcionalidade só é concluída quando código, testes, persistência, sincronização, acessibilidade e documentação aplicáveis estiverem validados.

## Baseline confirmado na abertura do plano

- A branch `Versao-2.0` já contém parte substancial da linha 2.5: missões diárias, metas estruturadas, foco configurável, sessões de foco, linha do tempo e resumos pessoais.
- O workflow `DOJO validation` do commit `13cb57ba586f0d3da8d423550a4fc49ea7678a06` terminou com sucesso em 14/12/2026: sintaxe aprovada e **28 testes automatizados aprovados, 0 falhas**.
- A branch antiga `dojo-2.5-dev` está seis commits atrás da referência `Versao-2.0`; foi preservada e não será usada como base para novos commits até reconciliação. A branch atual foi criada a partir da referência de produção para evitar trabalhar sobre uma base desatualizada.
- O service worker da referência-base usa cache `dojo-cache-v2-10`, com cache limitado aos arquivos estáticos do DOJO e sem armazenar chamadas externas/API.
- A Edge Function `delete-account` está ativa na versão 4 com `verify_jwt=true`; ainda falta teste funcional de preflight CORS e exclusão com conta descartável.
- O projeto Supabase foi listado como `ACTIVE_HEALTHY`, PostgreSQL 17.11. Entretanto, as consultas de SQL/migrações e verificações automáticas falharam/ficaram indisponíveis nesta auditoria por erro de autenticação do banco e estado de hibernação reportado pelo verificador. O estado do banco e suas políticas precisam ser reconfirmados antes de qualquer alteração de esquema.
- Os documentos legais ainda são minutas: faltam identificação do responsável, canal real de suporte/privacidade e revisão jurídica.
- O CI de 28 testes é uma evidência de testes automatizados, não substitui beta em Android/desktop, testes de acessibilidade, CORS, sincronização concorrente ou validação de dados reais.

## Escopo integrado da versão 2.5

### 1. Núcleo de coerência
- Hábitos e sequência de coerência.
- Missão diária: criação, vínculo opcional com meta, check-ins, investigação, adaptação, reagendamento, fechamento, arquivo/histórico e próxima missão.
- Diário, revisões e reflexões diárias.
- Recuperação após interrupções com acolhimento, clareza e próximo passo com data.

### 2. Direção e execução
- Metas com prioridade, prazo e etapas.
- Pomodoro de 5, 10, 15 e 25 minutos.
- Histórico de sessões concluídas.
- Linha do tempo individual e resumos de 7/30 dias.
- Relações entre metas, missões e foco quando fizer sentido e sem duplicar dados.

### 3. Dados, segurança e continuidade
- Login, logout, recuperação e exclusão de conta.
- Isolamento de dados por usuário e políticas RLS.
- Sincronização por revisão, barreira de hidratação e tratamento explícito de conflitos.
- Persistência local/offline e atualização segura do PWA.
- Backup v4 e restauração validada, mantendo compatibilidade com formatos antigos.
- Nunca armazenar respostas de Auth, perfil, APIs ou domínios externos no cache do service worker.

### 4. Interface e acessibilidade
- Revisão de navegação, hierarquia, telas pequenas e estados vazios.
- Feedback claro de salvamento, sincronização, erro, conflito e modo offline.
- Teclado, leitor de tela, contraste e ampliação.
- Sanitização de conteúdo dinâmico antes de inserir HTML.

### 5. Preparação futura — sem ativação
- Internacionalização: preparar arquitetura e centralização de textos; não publicar traduções incompletas. Idiomas prioritários planejados: português, inglês, espanhol, mandarim simplificado e hindi.
- DOJO Plus: documentar módulos futuros (calistenia, meditação/mantras, planejamento e relatórios avançados), sem billing, entitlements, paywall ou restrição de recursos.

## Fases de execução e portões

### Fase 0 — Proteção da base
- [x] Criar branch isolada `dojo-2.5-release-candidate` a partir de `Versao-2.0`.
- [x] Preservar `Versao-2.0` e a branch antiga `dojo-2.5-dev`.
- [x] Registrar o baseline e evidência de CI.
- [ ] Exportar e validar backup de uma conta de teste antes do beta.

### Fase 1 — Auditoria técnica aprofundada
- [ ] Revisar fluxo completo de sincronização, revisão otimista, fila, conflitos e hidratação.
- [ ] Revisar integridade e normalização dos dados carregados da nuvem.
- [ ] Revisar todas as transições de missão e o histórico arquivado.
- [ ] Revisar backup/restauração, limites, versões antigas e dados inesperados.
- [ ] Revisar XSS, validação de entradas, IDs dinâmicos, formulários e acessibilidade.
- [ ] Revisar service worker, atualização, fallback offline e cache em Android.
- [ ] Revalidar schema, migrations, grants, RLS e Edge Functions no Supabase quando a conexão administrativa estiver disponível.
- [ ] Resolver achados críticos/altos antes de adicionar novos recursos.

### Fase 2 — Fechamento funcional
- [ ] Completar lacunas do ciclo diário e sua ligação ao diário/revisão.
- [ ] Melhorar a navegação entre metas, missões e foco sem redundância.
- [ ] Melhorar relatórios para explicar tendências com contexto, não notas ou julgamentos.
- [ ] Garantir que todos os dados novos entrem em armazenamento local, nuvem e backup.
- [ ] Implementar somente melhorias que passem pela auditoria e tenham valor claro para o ciclo diário.

### Fase 3 — Preparação de produto
- [ ] Revisar textos de onboarding e primeira utilização para que um novo usuário entenda o DOJO sem explicação.
- [ ] Centralizar strings e preparar formatação regional sem ativar traduções incompletas.
- [ ] Documentar fronteiras futuras do Plus sem código de cobrança ou bloqueio.
- [ ] Revisar Política de Privacidade e Termos com dados reais do responsável e canal de contato.

### Fase 4 — Validação automatizada e regressão
- [ ] Executar CI após cada lote de mudanças.
- [ ] Manter testes de compatibilidade de backup e migração de dados.
- [ ] Cobrir funções puras de missão, metas, foco, timeline e relatórios.
- [ ] Acrescentar testes de integração de sincronização/concorrência quando o ambiente de teste permitir.
- [ ] Confirmar que todos os 32 testes atuais continuam passando; qualquer novo teste deve aumentar a cobertura útil.

### Fase 5 — Beta fechado
- [ ] Testar Android instalado e navegador desktop.
- [ ] Testar online/offline, atualização de cache e retorno da conexão.
- [ ] Testar conta nova, conta existente, duas contas distintas e dois aparelhos.
- [ ] Testar conflito offline simultâneo e decisão explícita de qual versão preservar.
- [ ] Testar exportação, restauração, backups antigos e arquivo inválido.
- [ ] Testar exclusão de conta com conta descartável e CORS.
- [ ] Testar navegação por teclado, leitor de tela, contraste e zoom.
- [ ] Registrar cada caso como aprovado, reprovado ou bloqueado.

### Fase 6 — Candidato final e publicação única
- [ ] Congelar escopo e código.
- [ ] Exportar backup e documentar reversão.
- [ ] Passar CI integral na branch candidata.
- [ ] Resolver todos os achados críticos/altos e riscos de perda de dados.
- [ ] Receber aprovação manual do responsável após o beta.
- [ ] Abrir PR da branch candidata para `Versao-2.0`.
- [ ] Publicar uma única atualização integrada somente após aprovação explícita do portão final.
- [ ] Confirmar URL publicada, versão/cache, instalação e funcionamento após atualização.

## Critérios de bloqueio do lançamento

Não publicar se houver: perda ou corrupção de dados; mistura entre contas; sobrescrita silenciosa em conflito; falha de login/recuperação/exclusão; backup inválido aceito; cache de dados privados; erro crítico de acessibilidade ou navegação; CORS incompatível com o domínio real; ou documentação legal sem responsável/canal de contato definidos.

## Dependências do responsável pelo projeto

Solicitar ao responsável somente quando necessário:
1. Testes no aparelho Android e, se possível, desktop.
2. Duas contas descartáveis para isolamento, sincronização e exclusão.
3. Identificação pública do responsável pelo serviço e canal de suporte/privacidade para os documentos legais.
4. Aprovação explícita do beta e da publicação final.

## Registro de execução

| Data | Atividade | Resultado |
|---|---|---|
| 25/12/2026 | Auditoria inicial do repositório e do Supabase | Parcial; findings registrados neste documento |
| 25/12/2026 | Verificação do workflow no commit 13cb57b | 28 testes aprovados; CI success |
| 25/12/2026 | Criação da branch candidata | Concluída; produção preservada |

**Status geral:** em preparação/auditoria. Não é uma versão liberada para publicação.


## Atualização de execução — 25/12/2026
- A validação de calendário real foi aplicada em `timeline.js`; o 29º teste cobre datas impossíveis.
- A sintaxe do módulo e quatro verificações Node.js isoladas passaram. A execução integral do CI após a alteração ainda não foi retornada pelo GitHub.
- Foi aberta a PR draft #3 (`[DRAFT] DOJO 2.5 — auditoria e candidato (não publicar)`) para manter o candidato revisável e preparar a validação. Ela permanece aberta, sem merge, sem publicação e sem deploy.
- O candidato tem como base o commit `13cb57ba586f0d3da8d423550a4fc49ea7678a06`; a branch `Versao-2.0` permanece intacta.


### Atualização técnica adicional — 25/12/2026
- Corrigida a validação de datas impossíveis em `timeline.js` e adicionado teste de regressão.
- Protegida a resolução de conflitos contra troca de conta/cliente durante operações assíncronas em `app.js`.
- A suíte agora declara 30 testes. Dois trechos alterados foram verificados isoladamente com Node.js; o CI completo da branch candidata ainda precisa confirmar todos os testes.
- Beta funcional ainda necessário para comprovar o comportamento real de troca de conta e concorrência.


### Rodada de validação e proteção de dados — 25/12/2026
- O histórico de foco agora passa por `normalizeFocusSessions()` antes de ser apresentado em relatórios, timeline e interface. Registros inválidos vindos da nuvem são ignorados na apresentação, sem apagar o snapshot original do usuário.
- `cloudSave()` agora confirma identidade do usuário e instância Supabase depois de cada leitura remota usada para abrir conflito, e restringe mensagens de erro à sessão/cliente que iniciou a operação.
- A suíte final desta rodada contém **32 testes**. GitHub Actions run #175, commit `4837285c681ee7eac0dfa2c11141cda2460ad855`: sintaxe aprovada, 32 testes aprovados, 0 falhas.
- A PR #3 permanece draft, aberta e não mesclada. Nenhum deploy ou alteração na branch de produção foi realizado.
- Pendências de maior prioridade: revalidar RLS/schema no Supabase com acesso administrativo, teste real de conflito/troca de conta, backup/restore em Android e CORS da Edge Function.


### Preparação de atualização PWA — 25/12/2026
- Como os arquivos estáticos são servidos por cache-first, a branch candidata teve o cache do service worker elevado de `dojo-cache-v2-10` para `dojo-cache-v2-11`, garantindo instalação de um shell candidato novo no beta.
- O service worker mantém navegação network-first, cache estático em allowlist e não armazena respostas de APIs/autenticação/outros domínios.
- GitHub Actions run #180, commit `ea2b3ebb51be3fe1218e7d95dd72e523cb24b82a`: sintaxe aprovada e 32 testes aprovados, 0 falhas.
- A comparação atual da branch candidata com `Versao-2.0` é 35 commits à frente e 0 atrás. Produção permanece intacta.


## Rodada DOJO Plus — primeira fatia funcional (25/12/2026)
- [x] Criar módulo de domínio com validação de rotinas, treinos, práticas e projetos.
- [x] Integrar tela Plus à navegação.
- [x] Incluir séries, registros de treino, práticas textuais, projetos e relatórios 7/30/90.
- [x] Incluir dados Plus no backup v5 e preservar compatibilidade v1-v4.
- [x] Preparar migration aditiva version 7; sem aplicação no banco até validar acesso, schema e RLS.
- [ ] Ativar sincronização Supabase após migration e testes em ambiente de teste.
- [ ] Concluir temporizadores, integrações de tarefas com metas/missões, áudio original/licenciado e refinamentos de relatórios.
- [ ] Validar em Android/desktop, troca de contas, offline, backup e acessibilidade.
- [ ] Aprovação final de beta, CORS, auditoria Supabase e revisão legal.

**Estado real:** a primeira fatia dos módulos está no código da candidata, mas os dados Plus são locais nesta etapa; ainda não é um lançamento público completo.
