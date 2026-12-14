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
