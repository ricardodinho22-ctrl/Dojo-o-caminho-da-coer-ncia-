# DOJO 2.5 — Plano Mestre de Integração e Lançamento

Atualizado em 25/12/2026. Este é o plano operacional atual; o histórico detalhado permanece no `DOJO_2.5_AUDIT_LOG.md`.

## Objetivo e decisões fixas

Consolidar uma atualização gratuita, integrada e validada, preservando os dados e a versão estável do DOJO.

1. Princípio central: coerência entre pensamento, palavra e ação; sem ranking, competição ou punição por falhas.
2. Desenvolver e validar em branch separada; não sobrescrever a versão estável durante o trabalho.
3. Preservar dados existentes e compatibilidade com backups antigos.
4. Nenhuma alteração destrutiva de banco ou Auth sem necessidade comprovada, revisão e validação.
5. DOJO Plus gratuito e desbloqueado durante lançamento e beta; sem cobrança, assinatura, compra vitalícia, paywall, entitlement ou bloqueio.
6. Não declarar testes manuais concluídos por inferência. Distinguir CI, testes anteriores confirmados pelo usuário e testes ainda pendentes.

## Estado atual confirmado

- Branch candidata: `dojo-2.5-release-candidate`.
- Base: `Versao-2.0`, commit `13cb57ba586f0d3da8d423550a4fc49ea7678a06`.
- Comparação GitHub: candidata à frente da base e 0 commits atrás; consultar a comparação viva da PR para a contagem atual.
- PR #3: aberta, draft, não mesclada; base `Versao-2.0`.
- Produção `Versao-2.0`: preservada e não alterada.
- CI #304 (push) e #305 (pull_request): sucesso no head verificado nesta revisão; sintaxe aprovada incluindo `plus.js`; 45/45 testes, 0 falhas.
- Service worker: `dojo-cache-v2-12`; backup: formato v5, compatível com v1-v4.
- Recursos implementados: núcleo 2.0/2.5, missões, metas, foco, timeline e primeira fatia funcional Plus (calistenia, práticas textuais, projetos e relatórios 7/30/90).
- Plus: armazenamento local separado por usuário/aparelho; backup v5; ainda sem sincronização cloud. Correção de preservação Plus durante hidratação cloud adicionada e coberta por regressão.
- Supabase: projeto `rhqfrsaiooddrudhbhum` `ACTIVE_HEALTHY`; Edge Function `delete-account` ativa v4, `verify_jwt=true`.
- Consultas SQL somente leitura e listagem de migrations falharam com PostgreSQL `28P01`. Schema/RLS/migrations não foram reconfirmados nesta rodada; nenhuma alteração no banco foi feita. Migration Plus v7 está preparada, não aplicada.
- Testes gerais de autenticação, troca de conta e isolamento foram aprovados anteriormente, conforme confirmação do usuário. Não repetir a bateria inteira sem motivo; validar a nova separação local Plus entre contas e repetir apenas fluxos afetados por mudanças.
- Política de Privacidade e Termos atualizados para beta 2.5, mas ainda contêm placeholders de responsável/contato e exigem revisão jurídica.
- Nenhum deploy ou merge foi realizado.

## Escopo integrado

### Núcleo de coerência
- Hábitos, sequência de coerência e reflexão diária.
- Missão diária: criação, check-ins, investigação, adaptação, reagendamento, fechamento e histórico.
- Diário, revisões e recuperação após interrupções com acolhimento, clareza e próximo passo.

### Direção e execução
- Metas com prioridade, prazo e etapas.
- Pomodoro 5/10/15/25 minutos e histórico de foco.
- Linha do tempo e resumos individuais.
- Relações entre metas, missões e foco conforme evolução do produto, sem duplicar dados.

### Dados e continuidade
- Login, logout, recuperação e exclusão de conta.
- Isolamento por usuário e políticas RLS.
- Sincronização por revisão, barreira de hidratação e conflitos explícitos.
- Persistência local/offline e atualização segura do PWA.
- Backup v5 e restauração validada; compatibilidade com formatos antigos.

### Primeira fatia DOJO Plus
- Rotinas de calistenia com séries/repetições/tempo e histórico.
- Registro de meditação silenciosa, respiração consciente e mantras textuais.
- Projetos/jornadas com intenção, prazo, etapas, pausa e retomada.
- Relatórios pessoais 7/30/90 dias, sem ranking.
- Sem áudio nem temporizadores guiados nesta primeira fatia.
- Plus local-only até validar Supabase e migration v7.

## Portões de execução

### Fase 0 — Proteção da base
- [x] Branch candidata criada sobre `Versao-2.0`.
- [x] Produção preservada.
- [x] PR draft #3 aberta, sem merge.

### Fase 1 — Auditoria técnica e integridade
- [x] Validação de datas reais na timeline.
- [x] Proteções contra troca de conta e respostas atrasadas na sincronização.
- [x] Normalização de sessões de foco remotas.
- [x] Compatibilidade de backups legados.
- [x] Hidratação remota atômica e restauração transacional.
- [x] Preservação dos dados Plus locais durante hidratação cloud e escolha de versão da nuvem.
- [ ] Revisão final do diff completo e testes manuais em dispositivo.
- [ ] Revalidar schema, migrations, grants, RLS e Edge Function quando acesso administrativo estiver disponível.

### Fase 2 — Fechamento funcional
- [x] Primeira fatia funcional Plus integrada à UI.
- [x] Backup v5 inclui dados Plus e mantém compatibilidade v1-v4.
- [x] Cache PWA inclui `plus.js` e usa v2-12.
- [ ] Testar manualmente persistência Plus, backup/restore e isolamento Plus entre contas.
- [ ] Não ampliar escopo com funcionalidades sem valor comprovado para o ciclo diário.

### Fase 3 — Produto e privacidade
- [x] README e plano de testes atualizados.
- [x] Política de Privacidade e Termos alinhados ao beta gratuito e ao Plus local.
- [ ] Preencher identificação do responsável e canal de contato.
- [ ] Revisão jurídica dos documentos.
- [ ] Confirmar onboarding, instruções de instalação e suporte.

### Fase 4 — Validação automatizada
- [x] CI #299 e #300: sintaxe aprovada e 45/45 testes.
- [ ] Manter CI verde após cada alteração subsequente.
- [ ] Acrescentar testes de integração de sincronização/concorrência quando ambiente de teste estiver disponível.

### Fase 5 — Beta fechado
- [ ] Testar Android instalado e navegador desktop.
- [ ] Testar online/offline, atualização do cache e retorno da conexão.
- [ ] Testar Plus: rotina, treino, práticas, projetos e relatórios.
- [ ] Testar backup v5 e restauração com dados reais de teste.
- [ ] Testar isolamento local Plus entre duas contas no mesmo aparelho.
- [ ] Testar CORS/preflight e exclusão com conta descartável.
- [x] Testes gerais de conta anteriores foram aprovados pelo usuário; repetir somente se necessário.
- [ ] Registrar cada caso como aprovado, reprovado ou bloqueado.

### Fase 6 — Candidato final e publicação
- [ ] Resolver bloqueio de acesso SQL ou decidir formalmente manter Plus local durante beta.
- [ ] Confirmar Pages, domínio, CORS e URL de produção.
- [ ] Congelar escopo, exportar backup e documentar rollback.
- [ ] Revisar diff completo e CI final.
- [ ] Preencher documentos legais e concluir revisão.
- [ ] Receber aprovação explícita do responsável.
- [ ] Tirar PR do draft, aprovar e mesclar em `Versao-2.0`.
- [ ] Verificar deploy do GitHub Pages e executar smoke test em Android/desktop.

## Critérios de bloqueio

Não publicar se houver perda/corrupção de dados, mistura entre contas, sobrescrita silenciosa em conflito, falha crítica de autenticação/exclusão, backup inválido aceito, cache de dados privados, falha grave de navegação/acessibilidade, CORS incompatível ou documentos legais sem responsável e canal de contato.

## Dependências do responsável

Solicitar somente quando chegarmos à etapa correspondente:
1. Testes no aparelho Android e, se possível, desktop.
2. Identificação pública do responsável e canal de suporte/privacidade.
3. Acesso ao painel Supabase para resolver a autenticação SQL, se o beta precisar de sincronização Plus.
4. Aprovação explícita do beta e da publicação final.
