# DOJO 2.5 — Plano oficial de validação e publicação

Atualizado em 25/12/2026. Este documento substitui os números e referências de cache obsoletos das versões anteriores deste roteiro.

## Estado confirmado da candidata

- Branch: `dojo-2.5-release-candidate`.
- Produção/base: `Versao-2.0`; não alterada.
- Pull Request #3: aberta, draft, não mesclada.
- Head verificado: `37213214bf3f43662f4a52a72d51c142a4105b60`.
- GitHub Actions runs #304 (push) e #305 (pull_request): concluídos com sucesso; sintaxe aprovada e suíte `npm test` aprovada, 45/45 testes e 0 falhas.
- Service worker da candidata: `dojo-cache-v2-12`.
- Backup atual: formato v5; formatos v1-v4 continuam aceitos.
- DOJO Plus: armazenamento local separado por usuário/aparelho; incluído no backup v5; ainda não sincronizado com Supabase.
- Migration Plus versão 7: preparada, não aplicada.
- Supabase: projeto `rhqfrsaiooddrudhbhum` em estado `ACTIVE_HEALTHY`; Edge Function `delete-account` ativa na versão 4, `verify_jwt=true`.
- Acesso SQL administrativo e listagem de migrations falharam com PostgreSQL `28P01 password authentication failed`. Schema, RLS e histórico de migrations não foram reconfirmados nesta rodada. Nenhuma alteração no banco foi feita.
- Security Advisor/Get Issues não retornou dados: a checagem foi marcada como unavailable por estado de hibernação reportado pelo endpoint; isso não é aprovação nem evidência de vulnerabilidade.
- Testes de autenticação, troca de conta e isolamento de perfil foram realizados anteriormente e o usuário confirmou que funcionaram. Não repetir a bateria completa sem necessidade; repetir testes direcionados se mudanças futuras afetarem autenticação, sessão ou sincronização.

## 1. Testes automatizados

- [x] Sintaxe JavaScript e suíte automatizada no CI.
- [x] Cobertura de backup v5 e compatibilidade v1-v4.
- [x] Cobertura de rotinas, séries, práticas, projetos e relatórios Plus.
- [x] Cobertura de datas, missões, foco, hidratação e restauração atômica.
- [x] `plus.js` incluído na verificação explícita `node --check`; run #294 concluído com sucesso.
- [x] Run #294 no head `1f3df528fca2b22800c0739a909981cd8915e927`: sintaxe aprovada; 45 testes aprovados, 0 falhas.

### Regressão de sincronização Plus

- [x] Normalização de perfil remoto preserva o objeto Plus local, sem depender de coluna remota.
- [x] Aplicação do snapshot grava e mantém `snapshot.plusData`.
- [x] Teste de regressão verifica a preservação do Plus na hidratação e na resolução de conflito.
- [x] CI #294 executou 45 testes, 45 aprovados e 0 falhas.

## 2. Testes manuais em navegador, Android e desktop

Marcar cada item como aprovado, reprovado ou bloqueado e registrar aparelho/navegador e observações.

- [ ] Abrir a candidata em Android e desktop; conferir carregamento, navegação e ausência de erros visíveis.
- [ ] Criar rotina de calistenia, marcar séries, salvar treino, fechar/reabrir e confirmar persistência.
- [ ] Registrar meditação, respiração e mantra; conferir histórico e relatório.
- [ ] Criar projeto, concluir etapas, pausar e retomar.
- [ ] Conferir relatórios de 7, 30 e 90 dias com dados de teste.
- [ ] Exportar backup v5, restaurar em perfil de teste e conferir dados de todos os módulos.
- [ ] Confirmar rejeição de backup inválido sem alteração do estado atual.
- [ ] Testar Plus offline e confirmar que os dados permanecem no aparelho.
- [ ] Testar especificamente a separação dos dados Plus entre duas contas no mesmo aparelho. Os testes gerais de conta já foram aprovados anteriormente; este item cobre a nova camada Plus.
- [ ] Confirmar que o aviso de armazenamento local e a recomendação de exportar backup estão claros.
- [ ] Testar atualização do service worker para `dojo-cache-v2-12`, uso offline e retorno online.
- [ ] Confirmar que cache não armazena respostas Supabase/Auth ou de outros domínios.
- [ ] Conferir formulários escuros, foco, contraste, zoom, labels, teclado e leitor de tela.

## 3. Supabase e segurança

- [x] Projeto identificado e status de serviço `ACTIVE_HEALTHY` confirmado.
- [x] Edge Function `delete-account` ativa, versão 4, `verify_jwt=true`.
- [ ] Restabelecer acesso administrativo SQL.
- [ ] Confirmar tabela `dojo_profiles`, colunas, tipos, defaults e versão de migrations.
- [ ] Confirmar RLS habilitada e políticas SELECT/INSERT/UPDATE limitadas a `auth.uid() = user_id`.
- [ ] Confirmar grants, FK de exclusão em cascata e privacidade de `dojo_schema_migrations`.
- [ ] Conferir URLs de redirecionamento do Auth e origin de produção no CORS.
- [ ] Testar preflight CORS no domínio publicado e rejeição de origem não autorizada.
- [ ] Testar exclusão funcional somente com conta descartável, confirmando remoção do perfil vinculado.
- [ ] Verificar ausência de chave service_role/secret em arquivos públicos e histórico da candidata.
- [ ] Consultar Security Advisor quando o endpoint estiver disponível.

### Portão específico da sincronização Plus

A opção segura para o primeiro beta é manter Plus local, com aviso e backup, caso o acesso administrativo continue bloqueado. Não habilitar sincronização Plus antes de:

1. Confirmar schema e RLS no projeto correto.
2. Aplicar a migration `20261225090000_dojo_plus_data.sql` em ambiente controlado.
3. Validar leitura, gravação, conflitos, troca de conta e compatibilidade de perfis antigos.
4. Só então incluir `plus_data` no payload e na normalização remota.

A migration está preparada e **não foi aplicada**. Não executar sem conexão válida e validação prévia.

## 4. Privacidade, termos e suporte

- [ ] Definir identificação do controlador/responsável pelo DOJO.
- [ ] Definir e-mail ou canal de contato para privacidade e suporte.
- [ ] Atualizar Política de Privacidade para explicar dados Plus locais, backup v5 e ausência temporária de sincronização Plus.
- [ ] Atualizar Termos para refletir DOJO 2.5 beta gratuito e ausência de cobrança.
- [ ] Revisar os documentos com orientação jurídica antes de abertura pública ampla.
- [ ] Conferir links das páginas legais dentro do aplicativo.

Os documentos continuam como minutas enquanto os campos do responsável/contato e a revisão jurídica estiverem pendentes. Não inventar dados do responsável.

## 5. Publicação e pós-publicação

- [ ] Confirmar fonte do GitHub Pages e URL exata de produção.
- [ ] Confirmar que Pages continua apontando para `Versao-2.0` durante a preparação.
- [ ] Fechar todos os bloqueios críticos e atualizar este plano/log com evidências.
- [ ] Revisar o diff completo da PR #3 e confirmar CI verde no head final.
- [ ] Solicitar aprovação explícita final antes de mesclar.
- [ ] Mesclar a PR #3 na branch `Versao-2.0`.
- [ ] Aguardar deploy do GitHub Pages e verificar URL pública.
- [ ] Fazer smoke test em Android e desktop, login, navegação, backup e PWA.
- [ ] Monitorar relatos iniciais e manter plano de rollback para o commit anterior.

## Critérios de bloqueio

Não publicar se houver perda ou mistura de dados, falha de isolamento, erro crítico de autenticação, backup que corrompa registros, conflito que sobrescreva dados silenciosamente, falha grave do PWA, CORS inseguro ou documentos legais sem responsável e contato definidos.

## Decisão de produto

Todos os módulos Plus implementados permanecem gratuitos e desbloqueados durante lançamento e beta. Não ativar billing, assinatura, compra vitalícia, paywall, entitlement ou bloqueio nesta fase. O núcleo gratuito permanece preservado.
