# DOJO 2.5 — Escopo e Plano de Execução

**Status:** implementação parcial; em auditoria e integração para beta fechado. Não liberado para publicação.  
**Data de referência:** 14/12/2026.  
**Branch candidata atual:** `dojo-2.5-release-candidate`. A branch histórica `dojo-2.5-dev` foi preservada, mas está seis commits atrás de `Versao-2.0`.  
**Branch de recuperação:** `backup/dojo-2.0-pre-2.5`.  
**Base de integração atual:** `Versao-2.0` — commit `13cb57ba586f0d3da8d423550a4fc49ea7678a06`.

## Objetivo

Evoluir o DOJO — Caminho da Coerência em um pacote expandido, modular, seguro e testável, preservando os recursos existentes. A filosofia central permanece: coerência entre pensamentos, palavras e ações; disciplina é coerência.

## Regras de execução

1. Não implementar antes de concluir a auditoria técnica do módulo afetado.
2. Não alterar a branch publicada durante o desenvolvimento.
3. Preservar funcionalidades e dados existentes.
4. Fazer backup antes de alterações arriscadas, especialmente em banco e migrações.
5. Não executar migrações destrutivas sem plano de reversão e confirmação explícita.
6. Testar sintaxe, testes automatizados, regressão, persistência, sincronização e isolamento de contas.
7. Distinguir testes automatizados, testes manuais executados pelo agente e testes que dependem do usuário.
8. Documentar commits, mudanças, riscos e resultados.
9. Nenhum pagamento, paywall ou bloqueio comercial será ativado no DOJO 2.5.

## Escopo aprovado

### Módulo 1 — Infraestrutura e segurança
- Corrigir riscos identificados na auditoria.
- Fixar versões de dependências externas.
- Revisar service worker, cache, atualização do PWA e comportamento offline.
- Testar sincronização, conflitos, persistência e recuperação de dados.
- Revisar autenticação, RLS, permissões e exclusão de conta.
- Fortalecer validação e restauração de backups.

### Módulo 2 — Hábitos e coerência
- Preservar hábitos e sequência de coerência existentes.
- Melhorar histórico e visualização da consistência.
- Rever recuperação após interrupções sem incentivar perfeccionismo.
- Garantir persistência e sincronização das alterações.

### Módulo 3 — Diário e reflexões
- Preservar diário, revisões e reflexões existentes.
- Integrar reflexões a registros pessoais e aprendizados.
- Permitir consultar histórico sem perder registros anteriores.
- Avaliar organização e busca de registros.

### Módulo 4 — Objetivos e missões
- Evoluir objetivos com etapas, prioridades e prazos.
- Melhorar agenda e fluxo de criação, conclusão e reagendamento de missões.
- Integrar missões a objetivos.
- Preservar o fluxo acolhedor de investigar e adaptar quando uma missão não é realizada.
- Manter histórico e próxima ação clara.

### Módulo 5 — Foco e produtividade
- Implementar Pomodoro configurável de 5, 10, 15 e 25 minutos.
- Registrar sessões concluídas.
- Permitir relacionar sessões a objetivos ou missões.
- Não transformar métricas em competição ou punição.

### Módulo 6 — Evolução pessoal
- Criar linha do tempo de conquistas, consistência e aprendizados.
- Apresentar indicadores individuais e contextualizados.
- Evitar rankings, comparação entre usuários e gamificação excessivamente punitiva.

### Módulo 7 — Interface e acessibilidade
- Revisar navegação, hierarquia visual e responsividade.
- Melhorar acessibilidade, estados vazios, feedback e mensagens de erro.
- Preservar identidade visual e filosofia do DOJO.

### Módulo 8 — Relatórios
- Criar relatórios pessoais semanais e mensais.
- Mostrar tendências com contexto e sem julgamentos.
- Garantir que relatórios respeitem privacidade e isolamento por conta.

### Módulo 9 — Internacionalização
- Preparar estrutura de textos, datas, números e preferências regionais.
- Não traduzir automaticamente textos de forma incompleta; validar cada idioma antes de publicar.

### Módulo 10 — Preparação DOJO Plus
- Preparar arquitetura modular para recursos premium futuros.
- Considerar calistenia, meditação/mantras, planejamento avançado e relatórios aprofundados.
- Não implementar cobrança, assinatura, compra vitalícia, paywall ou restrição comercial nesta versão.

## Auditoria técnica preliminar — somente leitura

### GitHub
- Repositório: `ricardodinho22-ctrl/Dojo-o-caminho-da-coer-ncia-`.
- A branch `Versao-2.0` apontava para o commit base congelado acima.
- A execução mais recente encontrada de validação e publicação nessa referência, em 30/11/2026, terminou com sucesso: sintaxe JavaScript, testes do projeto e GitHub Pages.
- Existem outras branches históricas; a base desta linha de trabalho foi explicitamente fixada no commit de `Versao-2.0`, não em branches históricas de nome 2.2.

### Supabase
- Projeto consultado: ativo e saudável; PostgreSQL 17.
- Tabela `public.dojo_profiles` contém hábitos, checks, diário, objetivos, revisões, frases personalizadas, lembretes, revisão e missões diárias.
- Políticas de SELECT, INSERT e UPDATE do perfil limitam acesso ao próprio `auth.uid()`; acesso anônimo à tabela de perfis está bloqueado.
- Edge Function `delete-account` está ativa com verificação JWT habilitada.
- Migrações registradas: `dojo_2_0_profile_sync_security` e `dojo_daily_missions`.

### Achados que exigem tratamento
1. Supabase Security Advisor: proteção contra senhas comprometidas está desativada. Avaliar e habilitar com validação do fluxo de autenticação.
2. Edge Function `delete-account`: CORS está configurado com origem curinga; restringir às origens efetivamente necessárias, após confirmar domínios de produção e teste.
3. A dependência Supabase carregada por CDN usa versão principal flutuante; fixar versão exata e validar compatibilidade.
4. Restauração de backup precisa de validação robusta de estrutura, tipos, limites e compatibilidade antes de gravar dados.
5. Sincronização e conflitos precisam de testes adicionais em cenários offline e multi-dispositivo.
6. Service worker e cache precisam de testes de atualização, falha de rede e recuperação de versão.
7. A tabela interna `dojo_schema_migrations` tem RLS habilitado sem políticas; privilégios para anon e authenticated estão revogados. Confirmar se deve permanecer estritamente interna e documentar a decisão.

## Portões de qualidade

Nenhum módulo será considerado concluído sem:
- revisão do código e dependências afetadas;
- testes automatizados pertinentes;
- testes de regressão dos fluxos existentes;
- verificação de persistência e sincronização quando aplicável;
- verificação de isolamento entre contas quando aplicável;
- documentação do resultado e limitações.

A publicação depende da aprovação do pacote integrado, dos testes manuais do usuário e da resolução de todos os riscos críticos.

## Fora do escopo de implementação imediata

- Cobranças, assinaturas e compra vitalícia.
- Ativação do paywall.
- Rankings ou competição entre usuários.
- Alterações destrutivas de banco sem plano de reversão.
- Publicação automática de funcionalidades ainda não validadas.

**Próxima etapa:** auditoria aprofundada do código, testes e fluxos de dados, começando por infraestrutura, segurança, sincronização e backup. Nenhuma funcionalidade do pacote foi implementada nesta etapa.


## Status de execução — 14/12/2026

| Frente | Estado |
|---|---|
| Infraestrutura e segurança | Parcialmente implementada; CORS implantado na Edge Function v4, teste funcional pendente |
| Hábitos e sequência | Recursos existentes preservados; testes reais adicionais pendentes |
| Diário e reflexões | Recursos existentes preservados; integração aprofundada ainda pendente |
| Objetivos e missões | Metas com prioridade, prazo e etapas implementadas; missão existente preservada |
| Foco e produtividade | Pomodoro configurável e histórico de sessões implementados |
| Evolução pessoal | Linha do tempo e resumos de 7/30 dias implementados |
| Interface e acessibilidade | Nova tela Evolução e melhorias de metas/foco implementadas; auditoria manual pendente |
| Relatórios | Resumos pessoais iniciais implementados |
| Internacionalização | Planejada, ainda não implementada |
| DOJO Plus | Catálogo e arquitetura comercial ainda pendentes; pagamentos continuam fora do escopo |

### Estado técnico confirmado

- Branch de trabalho: `dojo-2.5-dev`.
- Backup de recuperação: `backup/dojo-2.0-pre-2.5`.
- Referência publicada preservada: `Versao-2.0`.
- Supabase migration 6 aplicada: coluna `focus_sessions` JSONB e registro customizado versionado.
- CI: 22 testes aprovados no commit de código `69fdfbd2a3fe89ca5117eac7ecc372bef32624df`.
- Nenhuma alteração foi publicada no GitHub Pages de produção.
- A Edge Function de exclusão foi alterada no repositório, mas não foi republicada.
- Nenhum pagamento, paywall ou bloqueio Plus foi ativado.

### Próxima sequência

1. Finalizar revisão de compatibilidade de dados e validação do backup.
2. Acrescentar testes automatizados de integração de armazenamento/perfil e revisar concorrência.
3. Preparar internacionalização sem traduzir parcialmente a interface.
4. Documentar catálogo de recursos Plus sem ativar entitlements ou cobrança.
5. Executar beta manual no Android e desktop antes de abrir pull request para a branch de publicação.


## Atualização de controle — 25/12/2026
- A linha 2.5 já possui implementação parcial integrada na referência `Versao-2.0`: metas estruturadas, Pomodoro configurável, histórico de foco, linha do tempo, resumos pessoais, backup v4 e proteções adicionais de sincronização.
- O CI no commit `13cb57ba586f0d3da8d423550a4fc49ea7678a06` passou com 28 testes e 0 falhas.
- A branch `dojo-2.5-release-candidate` foi criada a partir dessa referência para continuar o trabalho isolado.
- A branch anterior `dojo-2.5-dev` está seis commits atrás e não será usada como base sem reconciliação.
- A verificação administrativa do Supabase está temporariamente bloqueada por falha de autenticação do banco; não executar novas migrations até revalidar schema e políticas.
- A versão permanece em auditoria; os testes manuais e a aprovação do beta continuam obrigatórios.
