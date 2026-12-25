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
- [x] Última suíte de código confirmada: **38 testes aprovados, 0 falhas**, no commit `76e100ad3318d3816b682ab8bbf82ba025b648ff` (GitHub Actions run #226, 25/12/2026). Esta medição substitui os números históricos registrados nas seções posteriores.
- [ ] Adicionar testes de navegador automatizados para fluxos integrados quando a infraestrutura de browser test estiver definida.
- [x] Compatibilidade de missão legada sem `closing` e rejeição de datas impossíveis em chaves arquivadas (teste 33).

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

1. Instalar o PWA no Android e testar atualização para cache `dojo-cache-v2-11`.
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


## 14. Estado da auditoria em 25/12/2026
- A branch candidata `dojo-2.5-release-candidate` foi criada a partir de `Versao-2.0`; a produção não foi alterada.
- A branch antiga `dojo-2.5-dev` está seis commits atrás da referência `Versao-2.0` e foi preservada.
- O projeto Supabase aparece como `ACTIVE_HEALTHY` e a Edge Function `delete-account` está ativa na versão 4 com `verify_jwt=true`.
- A leitura administrativa de migrations e a execução SQL falharam por `password authentication failed`; o verificador de issues também retornou checagens indisponíveis. Portanto, a validação de schema/RLS está bloqueada, não aprovada.
- O CI confirmado de 28 testes não substitui a validação manual descrita neste plano.


## 15. Atualização da branch candidata — 25/12/2026
- A suíte no repositório declara agora 29 testes.
- Foi incluída cobertura para datas impossíveis na linha do tempo e nos resumos.
- A validação isolada do módulo `timeline.js` passou em 4 verificações Node.js.
- A execução completa de CI dos 29 testes ainda está pendente; não considerar este item aprovado até haver um run verde.


## 16. Troca de conta durante resolução de conflito
1. Com uma conta de teste, provocar um conflito de sincronização entre duas sessões.
2. Iniciar a resolução escolhendo a nuvem e, enquanto a leitura estiver pendente, encerrar a sessão ou trocar de conta.
3. Confirmar que os dados remotos da conta anterior não aparecem no estado local da nova conta.
4. Repetir escolhendo manter a versão local; confirmar que uma resposta atrasada não altera o estado da sessão seguinte.
5. Repetir com troca de cliente/configuração e confirmar interrupção segura.


## 17. Validação da rodada 25/12/2026
- `normalizeFocusSessions()` filtra sessões remotas inválidas antes da renderização e de relatórios; o estado original permanece intacto.
- `cloudSave()` verifica usuário e cliente após leituras remotas de conflito e limita mensagens de erro à sessão atual.
- GitHub Actions run #175: sintaxe aprovada, 32 testes aprovados, 0 falhas.
- O beta manual continua obrigatório para troca de conta, conflito real, Android/offline e restauração de backup.


## 18. Compatibilidade de missões em backups legados
1. Importar um backup com missão antiga sem a propriedade opcional `closing`; confirmar que é aceito.
2. Importar uma missão com `closing: null`; confirmar que é aceita.
3. Tentar importar chave arquivada com data impossível, por exemplo `2026-02-31#id`; confirmar rejeição antes de qualquer alteração nos dados.
4. Confirmar que backups válidos atuais continuam preservando missões arquivadas.


## 19. Hidratação atômica de perfil remoto
1. Criar uma conta de teste com perfil remoto válido contendo hábitos, marcações, diário, metas, revisões, missões, foco, frases e lembretes.
2. Entrar em outro aparelho e confirmar que o perfil completo é carregado e persistido localmente.
3. Em ambiente de teste, simular resposta remota com uma meta malformada; confirmar que nenhum campo do estado anterior é parcialmente substituído.
4. Repetir com data de marcação impossível, sessão de foco inválida, missão malformada e horário de lembrete inválido.
5. Simular falha de quota/armazenamento local durante a persistência; confirmar que o estado em memória não é aplicado parcialmente.
6. Durante um conflito, escolher a versão da nuvem com perfil válido e confirmar carregamento completo.
7. Repetir a escolha da nuvem com perfil inválido; confirmar que o conflito permanece disponível e a versão local continua intacta.
8. Repetir com dados legados válidos da versão 2.0 para garantir compatibilidade.


## 20. Restauração transacional de backup — 25/12/2026
- A importação valida o JSON completo antes de pedir confirmação.
- Após a confirmação, grava primeiro o snapshot validado no armazenamento local e registra a sincronização pendente; somente então aplica o snapshot ao estado em memória.
- Se a gravação falhar, o estado em memória permanece intacto e o marcador de sincronização anterior é restaurado.
- Foram adicionados três testes de regressão em `backup-atomic.test.js`: gravação antes da aplicação, falha de persistência sem mutação do estado e restauração do marcador pendente.
- GitHub Actions run #226 concluído: sintaxe aprovada, **38/38 testes aprovados e 0 falhas**. O run #224 também havia aprovado a mesma suíte.
- Testes manuais de restauração com dados reais e armazenamento cheio continuam pendentes no roteiro beta.


## 20. DOJO Plus — validação do beta gratuito

### Testes automatizados
- [ ] Validar criação de rotina com diferentes exercícios, séries, repetições e segundos.
- [ ] Rejeitar rotina vazia, séries fora do limite e unidades desconhecidas.
- [ ] Registrar apenas séries que pertencem à rotina selecionada.
- [ ] Validar práticas de meditação, respiração e mantra, duração e datas.
- [ ] Validar criação de projeto, prazo e conclusão imutável de etapas.
- [ ] Conferir relatórios 7/30/90 com registros dentro e fora do período.
- [ ] Validar importação de backup v5 e compatibilidade com v1-v4.
- [ ] Confirmar que Plus não entra no payload Supabase antes da migration.

### Testes manuais Android/desktop
- [ ] Criar rotina, marcar séries, salvar treino, fechar e reabrir o app.
- [ ] Criar prática de respiração/meditação/mantra e verificar histórico.
- [ ] Criar projeto, marcar etapas, pausar e retomar.
- [ ] Conferir relatórios 7/30/90 com dados reais.
- [ ] Exportar backup v5, restaurar em conta/aparelho de teste e verificar todos os dados.
- [ ] Trocar entre duas contas no mesmo aparelho e confirmar isolamento dos dados Plus.
- [ ] Usar offline e confirmar persistência local.
- [ ] Confirmar aviso claro de que Plus ainda não sincroniza com a nuvem.
- [ ] Conferir contraste, foco, labels e leitor de tela.

### Portão de sincronização
- [ ] Restabelecer acesso administrativo Supabase e confirmar projeto/schema/RLS.
- [ ] Aplicar migration 20261225090000_dojo_plus_data.sql em ambiente de teste.
- [ ] Só então habilitar plus_data no payload e normalização de perfil remoto.
- [ ] Testar conflito entre dois dispositivos e troca de conta.
