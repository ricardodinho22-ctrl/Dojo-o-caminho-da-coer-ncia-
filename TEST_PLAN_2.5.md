# DOJO 2.5 — Plano de testes de validação

Este roteiro separa CI automatizado, verificações no Supabase e testes manuais que dependem de navegador/dispositivo. Use contas descartáveis para fluxos de segurança e exclusão.

## 1. Antes de testar

1. Não use a conta principal em testes de exclusão.
2. Exporte um backup JSON da conta de teste e guarde uma cópia fora do aparelho.
3. Teste somente a branch de desenvolvimento em ambiente separado; a branch publicada permanece `Versao-2.0`.
4. Registre cada resultado como aprovado, reprovado ou bloqueado.

## 2. CI automatizado

- [x] Sintaxe JavaScript verificada no GitHub Actions.
- [x] Testes de reflexões, IDs estáticos, cache PWA, RLS, missões, backup, segurança, metas, foco e linha do tempo.
- [x] Última suíte confirmada nesta rodada: 22 testes aprovados, 0 falhas.
- [ ] Adicionar testes de navegador automatizados para fluxos integrados quando a infraestrutura de browser test estiver definida.

## 3. Supabase e persistência

1. Confirmar que `dojo_profiles.focus_sessions` é JSONB, NOT NULL e default `[]`.
2. Confirmar que `dojo_schema_migrations` registra versão 6.
3. Confirmar que RLS de `dojo_profiles` continua habilitada e que SELECT/INSERT/UPDATE exigem `auth.uid() = user_id`.
4. Com duas contas descartáveis, confirmar que dados de perfil e sessões de foco não atravessam contas.
5. Criar uma sessão de foco concluída e confirmar que a coluna `focus_sessions` recebe o registro no perfil correto.
6. Sair, entrar novamente e confirmar que a sessão aparece no histórico.
7. Testar sincronização entre dois aparelhos e conflito por edições offline simultâneas.
8. Confirmar que perfis antigos recebem array vazio por default e continuam compatíveis.

## 4. Metas estruturadas

1. Criar uma meta com prioridade baixa, normal e alta em rodadas separadas.
2. Criar meta com e sem prazo.
3. Criar meta com várias etapas.
4. Marcar e desmarcar etapas; conferir progresso percentual.
5. Concluir e reabrir a meta; conferir registro na linha do tempo.
6. Recarregar, sair/entrar e conferir persistência.
7. Confirmar que metas antigas continuam visíveis com prioridade normal, sem prazo e sem etapas.

## 5. Pomodoro e histórico de foco

1. Testar 5, 10, 15 e 25 minutos.
2. Confirmar que o seletor fica bloqueado durante a contagem.
3. Reiniciar a sessão e confirmar que uma sessão incompleta não é registrada.
4. Concluir uma sessão e confirmar histórico local, resumo e sincronização.
5. Exportar backup v4 e confirmar que as sessões estão incluídas.
6. Restaurar backup v4 e confirmar sessões.
7. Restaurar backups antigos e confirmar que o histórico começa vazio, sem apagar outros dados.

## 6. Linha do tempo e relatórios

1. Registrar hábito, diário, revisão, missão, etapa de meta, meta concluída e sessão de foco.
2. Confirmar que os eventos aparecem na linha do tempo com data coerente.
3. Conferir resumos dos últimos 7 e 30 dias.
4. Confirmar que eventos não aparecem duplicados após arquivar/reagendar missão.
5. Confirmar que não há ranking, comparação ou exposição de dados de outras contas.

## 7. Backup e restauração

1. Exportar backup v4 com dados de todos os módulos.
2. Alterar alguns dados e restaurar o backup.
3. Confirmar hábitos, checks, diário, metas, etapas, revisões, missões, frases, lembretes e foco.
4. Testar JSON inválido, datas impossíveis, tipos incorretos, estados de missão inválidos, frases longas e arquivos acima de 10 MB.
5. Confirmar que um backup inválido é rejeitado antes de substituir o estado atual.
6. Testar formatos antigos 1, 2 e 3.

## 8. PWA e segurança do cache

1. Instalar o PWA no Android e testar atualização para cache `dojo-cache-v2-9`.
2. Testar navegação online e offline.
3. Testar retorno online e carregamento de módulos estáticos.
4. Confirmar que requisições do Supabase, Auth, APIs e domínios externos não são armazenadas no Cache Storage.
5. Confirmar que o service worker não apaga caches de outros aplicativos na mesma origem.
6. Testar leitor de tela, teclado, zoom, contraste e telas pequenas.

## 9. Autenticação e exclusão de conta

1. Testar cadastro, login, logout e recuperação de senha com conta descartável.
2. Confirmar URLs permitidas de redirecionamento no Supabase.
3. A Edge Function versão 4 está publicada com origin GitHub Pages permitido e `verify_jwt=true`.
4. Testar preflight CORS a partir do domínio permitido e rejeição de domínio não permitido.
5. Testar exclusão com conta descartável e confirmar que somente a conta autenticada é removida.
6. Não publicar chave service role no cliente ou no repositório.

## 10. Pendências que dependem de configuração externa

- [ ] Verificar no painel Supabase se o plano permite proteção contra senhas vazadas (documentação indica Pro ou superior).
- [ ] Confirmar o endereço de produção permitido no CORS.
- [ ] Republicar a Edge Function somente após confirmar o domínio e executar teste com conta descartável.
- [ ] Testes reais em Android e desktop.
- [ ] Revisão jurídica de Política de Privacidade e Termos, responsável e canal de suporte.

## Critério de aprovação do beta

Não publicar enquanto houver perda de dados, falha de isolamento entre contas, erro crítico de autenticação, backup que corrompa dados, conflito que sobrescreva silenciosamente ou falha grave no PWA. A aprovação do CI não substitui testes reais.


## 11. Migração de dados e timestamps (adicionado)
1. Preparar um perfil de teste com sessões de foco na nuvem e um snapshot local antigo sem a propriedade `focusSessions`, com sincronização pendente.
2. Confirmar que a primeira sincronização preserva todas as sessões remotas.
3. Repetir com um snapshot local que já contenha sessões próprias e confirmar que o histórico local é preservado.
4. Restaurar backup com timestamps válidos de metas e etapas.
5. Confirmar rejeição de backup com `completedAt`, `createdAt` ou `updatedAt` malformados, sem alterar os dados existentes antes da validação.


## 12. Barreira de hidratação inicial
1. Com uma conta de teste e conexão lenta, iniciar sessão e editar um campo imediatamente após autenticar.
2. Confirmar que a alteração fica salva localmente, mas nenhuma escrita remota ocorre antes da leitura do perfil.
3. Com dados remotos existentes e sincronização local pendente, confirmar reconciliação antes da primeira escrita.
4. Repetir com perfil novo e confirmar que a criação remota ocorre somente após a consulta inicial confirmar ausência de perfil.
5. Simular falha de leitura; confirmar que o DOJO não envia um snapshot incompleto para a nuvem.


## 13. Edição concorrente durante a hidratação
1. Entrar em uma conta com dados remotos existentes.
2. Em conexão lenta, editar um hábito ou diário antes de a leitura inicial terminar.
3. Confirmar que o aplicativo apresenta o conflito e não substitui a edição local.
4. Escolher explicitamente a versão local e confirmar que a gravação respeita a revisão remota.
5. Repetir escolhendo a versão da nuvem e confirmar que a edição local é descartada somente após confirmação explícita.

6. Em uma conta com snapshot legado e histórico remoto, concluir uma sessão de foco enquanto a consulta inicial ainda está pendente. Confirmar que a sincronização mantém o histórico remoto e acrescenta a sessão recém-concluída sem duplicatas.


## 14. DOJO 2.5.1 — estabilização

### Pomodoro com prazo absoluto
1. Iniciar uma sessão curta em um navegador de teste.
2. Deixar o DOJO em segundo plano por mais tempo que um intervalo de atualização e retornar; conferir se o visor reflete o tempo real restante, sem atraso acumulado.
3. Repetir com tela bloqueada no Android e conferir a retomada do visor.
4. Testar expiração enquanto o app está em segundo plano e confirmar que a sessão é registrada uma única vez ao retomar.
5. Reiniciar antes do fim e confirmar que nenhuma sessão incompleta é registrada.
6. Encerrar o processo do PWA pelo sistema e reabrir: registrar como limitação/resultado separado, pois esta implementação não persiste uma sessão ativa entre reinicializações.

### Histórico de metas e etapas
1. Concluir uma etapa, reabri-la e concluir novamente; conferir dois eventos históricos.
2. Concluir uma meta, reabri-la e concluir novamente; conferir dois eventos históricos.
3. Conferir linha do tempo e resumo de 7/30 dias para períodos que incluam cada conclusão.
4. Confirmar que metas antigas sem `completionHistory` continuam exibindo seu evento legado.
5. Exportar e restaurar backup v4 após essas operações; confirmar que os históricos permanecem nos objetos de meta/etapa.


### CI da rodada 2.5.1
- [x] Sintaxe JavaScript aprovada no GitHub Actions.
- [x] 30 testes automatizados aprovados, 0 falhas.
- [ ] Teste manual no Android com tela bloqueada e retorno do segundo plano.
- [ ] Teste manual de metas reabertas, linha do tempo e restauração de backup v4.
