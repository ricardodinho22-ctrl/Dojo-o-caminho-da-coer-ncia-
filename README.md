# DOJO — Caminho da Coerência · DOJO 2.5

Aplicativo web instalável (PWA) para registrar compromissos, refletir sobre escolhas e acompanhar a própria evolução. O princípio central é coerência entre pensamento, palavra e ação — sem ranking e sem exigência de perfeição.

> **Disciplina é coerência.**

## Recursos

- Painel diário, hábitos e compromissos personalizados.
- Missões diárias com check-ins, investigação de obstáculos, adaptação, reagendamento e encerramento.
- Sequência de coerência com marcos de 3, 7, 15 e 30 dias.
- Diário pessoal, revisões semanais e metas com prioridades, prazos e etapas.
- Pomodoro configurável, histórico de foco e linha do tempo individual.
- Reflexões diárias e frases pessoais.
- Lembretes locais enquanto o aplicativo permanece aberto.
- Login por e-mail/senha, recuperação de senha, sincronização de perfil e resolução explícita de conflitos.
- Backup JSON v5, com compatibilidade de importação para formatos v1-v4.
- PWA com funcionamento offline e cache restrito aos arquivos estáticos do aplicativo.

## DOJO Plus — beta gratuito

A primeira implementação funcional na branch candidata oferece:
- Rotinas de calistenia com exercícios, séries, repetições/tempo e histórico.
- Registro de meditação silenciosa, respiração consciente e mantras/frases pessoais.
- Projetos/jornadas com intenção, prazo opcional, etapas e pausa/retomada.
- Relatórios pessoais de 7, 30 e 90 dias, sem ranking.

Os dados Plus são armazenados localmente e separados por conta no aparelho. Eles entram no backup JSON v5, mas **ainda não sincronizam com o Supabase**. A interface informa essa limitação; exporte backups antes de trocar de aparelho ou limpar os dados do navegador.

Todos os recursos Plus implementados permanecem gratuitos e desbloqueados durante o lançamento e o beta. Não há billing, assinatura, compra vitalícia, paywall, entitlement ou bloqueio. Não há catálogo de áudio nesta versão.

## Tecnologias

- HTML, CSS e JavaScript ES Modules.
- PWA / Service Worker.
- GitHub Pages.
- Supabase Auth e PostgreSQL.
- Row Level Security (RLS).

## Desenvolvimento e testes

Os módulos ES e o PWA precisam de HTTP(S); não abra `index.html` diretamente.

```bash
python -m http.server 8000
```

Abra `http://localhost:8000`. Para testes automatizados, execute `npm test`.

O GitHub Actions executa verificação de sintaxe e a suíte automatizada. Na candidata, o run #283 (25/12/2026) passou no commit `37213214bf3f43662f4a52a72d51c142a4105b60`; a suíte registrada no log da rodada tem 45 testes aprovados e 0 falhas. CI não substitui os testes manuais em Android/desktop, offline, backup/restauração e Plus.

## Supabase e segurança

- Projeto Supabase: `rhqfrsaiooddrudhbhum`, confirmado como `ACTIVE_HEALTHY`.
- A Edge Function `delete-account` está ativa na versão 4 com `verify_jwt=true`.
- O acesso administrativo SQL falhou com erro PostgreSQL `28P01`; por isso schema, RLS e migrations precisam ser reconfirmados antes de qualquer alteração no banco.
- A migration aditiva Plus versão 7 está em `supabase/migrations/20261225090000_dojo_plus_data.sql`, mas **não foi aplicada**.
- Não habilitar sincronização Plus até confirmar schema/RLS e testar a migration.
- Nunca coloque chave `service_role` ou chave secret no cliente.

## Privacidade e termos

As páginas `privacy.html` e `terms.html` estão disponíveis no aplicativo, mas continuam como minutas. Antes da abertura pública ampla, é necessário identificar o responsável pelo serviço, incluir canal válido de contato e concluir revisão jurídica. Não publicar com placeholders.

## Publicação

A branch `dojo-2.5-release-candidate` é candidata de validação. A produção `Versao-2.0` permanece preservada. A PR #3 está aberta em modo draft e não foi mesclada.

**Não configure o GitHub Pages para publicar a candidata antes de concluir os portões de validação.** Consulte `TEST_PLAN_2.5.md`, `DOJO_2.5_AUDIT_LOG.md`, `DOJO_2.5_MASTER_PLAN.md` e `DOJO_PLUS_PRODUCT_SPEC.md` para decisões, arquitetura e roteiro de liberação.

## Decisões do lançamento

1. Primeiro lançamento em beta gratuito.
2. Todos os módulos Plus implementados ficam abertos durante lançamento e testes.
3. Nenhuma cobrança ou bloqueio até validação posterior e decisão explícita.
4. O núcleo gratuito permanece preservado.
5. Internacionalização para outros idiomas é uma etapa posterior, após estabilização do beta.
