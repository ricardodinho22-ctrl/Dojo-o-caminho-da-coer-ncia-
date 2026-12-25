# DOJO 2.5 — Escopo e controle de mudanças

## Estado operacional atual — 25/12/2026

- Branch candidata: `dojo-2.5-release-candidate`, baseada em `Versao-2.0`.
- A candidata está à frente da base e 0 commits atrás; consulte a comparação viva da PR para a contagem atual.
- PR #3: draft, aberta e não mesclada. Produção permanece intacta.
- CI #323/#324: sintaxe aprovada e 48/48 testes, 0 falhas.
- Backup v5 com compatibilidade v1-v4; service worker cache v2-12.
- Primeira fatia Plus funcional: calistenia, práticas textuais, projetos e relatórios 7/30/90.
- Plus permanece local-only e entra no backup; não é enviado ao Supabase.
- Migration v7 preparada, não aplicada. Projeto Supabase ativo, mas consultas SQL/migrations bloqueadas por erro de autenticação PostgreSQL 28P01.
- Testes gerais de conta foram aprovados anteriormente pelo usuário. A nova camada Plus ainda precisa de teste específico de isolamento local entre contas.
- Documentos legais revisados como minutas; falta identificação do responsável, contato válido e revisão jurídica.
- Nenhuma cobrança, paywall ou bloqueio Plus será ativado no lançamento/beta.

## Objetivo

Entregar uma atualização integrada com valor real para o ciclo diário de coerência, sem comprometer estabilidade, dados, privacidade ou acessibilidade.

## Escopo incluído

### Núcleo e execução
- Hábitos, sequência de coerência, missões diárias e histórico.
- Diário, reflexões, metas, etapas e revisões.
- Pomodoro, sessões de foco, linha do tempo e relatórios pessoais.

### Segurança e continuidade
- Auth, isolamento por usuário, RLS e exclusão de conta.
- Sincronização com revisão e conflitos explícitos.
- Persistência local/offline, PWA e cache restrito a arquivos estáticos.
- Backup v5, restauração validada e compatibilidade com formatos antigos.

### DOJO Plus — primeira fatia
- Calistenia com rotinas, séries, repetições/tempo e histórico.
- Registro textual de meditação, respiração e mantra.
- Projetos/jornadas com etapas, pausa e retomada.
- Relatórios pessoais 7/30/90.
- Armazenamento local separado por conta e backup JSON v5.
- Sincronização Plus adiada até validar schema/RLS e migration v7.

## Fora do escopo desta publicação
- Cobrança, assinatura, compra vitalícia, paywall, entitlements ou bloqueio.
- Catálogo de áudio não original/licenciado.
- Temporizadores guiados de meditação/respiração e temporizador de descanso.
- Internacionalização parcial; a preparação multilíngue será fase posterior.
- Funcionalidades candidatas ainda não implementadas ou não testadas.

## Regras de mudança
- Alterações devem preservar a versão estável e dados legados.
- Migrações de banco devem ser aditivas, reversíveis quando possível e validadas antes da execução.
- Não ativar sincronização Plus com banco não verificado.
- Não declarar aprovação manual sem evidência.
- Mudanças com risco de perda de dados exigem backup, teste e aprovação.

## Histórico de planejamento

As seções e decisões anteriores deste documento foram elaboradas em 14/12/2026 e permanecem como histórico do escopo original. Para estado de execução atual, prevalece a seção inicial e o `DOJO_2.5_MASTER_PLAN.md`.
