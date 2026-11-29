# DOJO 2.0 — Plano de testes de validação

Este roteiro separa verificações estáticas feitas no código de testes que dependem do Supabase, do endereço publicado e de aparelhos reais. Use contas descartáveis nos testes de segurança e exclusão.

## A. Preparação segura
1. Exporte um backup JSON da conta principal e guarde uma cópia fora do aparelho.
2. Confirme no GitHub que a branch de publicação do Pages será `Versao-2.0`.
3. Não execute testes de exclusão usando a conta principal.

## B. Atualização do banco Supabase
1. Abra o projeto Supabase usado pelo DOJO.
2. Acesse SQL Editor.
3. Abra o arquivo `schema.sql` desta branch e execute o script inteiro.
4. Confirme que `dojo_profiles` possui as colunas `custom_quotes`, `reminders` e `revision`.
5. Confirme que a tabela `dojo_schema_migrations` registra as versões 2, 3 e 4.
6. Confirme que as políticas RLS de SELECT, INSERT e UPDATE continuam ativas para `auth.uid() = user_id`.

## C. Publicar exclusão de conta
A Edge Function já está publicada e foi testada com uma conta descartável em 29/11/2026. O procedimento abaixo serve para uma futura republicação ou repetição controlada do teste.
1. No ambiente com Supabase CLI, faça login e vincule o projeto pelo ref `rhqfrsaiooddrudhbhum`.
2. Configure o secret do servidor com a chave service role: `supabase secrets set SUPABASE_SERVICE_ROLE_KEY=...`.
3. Publique a função: `supabase functions deploy delete-account`.
4. Nunca coloque a chave service role em `app.js`, no GitHub Pages ou em mensagens.
5. Crie uma conta descartável, entre nela no DOJO, solicite exclusão e confirme no painel Authentication e na tabela `dojo_profiles` que a conta e o perfil foram removidos.

## D. RLS com duas contas
1. Crie duas contas descartáveis, A e B.
2. Entre com A, crie hábitos, meta e diário.
3. Entre com B em outro navegador/perfil e crie dados diferentes.
4. Confirme que cada conta vê apenas seus próprios dados.
5. Tente consultar o perfil da outra conta usando a sessão autenticada correspondente; a RLS deve impedir leitura e alteração cruzada.
6. Não use a conta de produção para esse teste.

A sincronização entre duas sessões/dispositivos com a mesma conta e o isolamento entre contas foram aprovados pelo usuário. O teste específico de conflito por edição offline simultânea ainda está pendente.\n\n## E. Conflito entre aparelhos
1. Entre com a mesma conta de teste em dois aparelhos/navegadores.
2. Desconecte a internet do aparelho 1 e altere um hábito ou registro.
3. No aparelho 2, conectado, faça outra alteração e aguarde a sincronização.
4. Reconecte o aparelho 1 e abra o DOJO.
5. O app deve detectar a revisão diferente e apresentar as opções de manter este aparelho ou usar a versão da nuvem.
6. Teste cada opção em uma rodada separada e confira que nenhuma escolha apaga silenciosamente dados sem confirmação.

## F. Backup e recuperação
1. Exporte o backup.
2. Faça uma alteração de teste.
3. Restaure o backup e confirme que hábitos, marcações, diário, metas, revisões, frases pessoais e lembretes retornaram.
4. Teste um JSON inválido e um arquivo maior que 10 MB; o app deve rejeitar sem substituir os dados atuais.
5. Teste recuperação de senha usando uma conta descartável e confirme o endereço de redirecionamento permitido no Supabase.

## G. PWA, rede e acessibilidade
1. No Android, atualize a página, feche e abra o app instalado; confirme a nova reflexão diária e o cache atualizado.
2. Abra o app offline, navegue pelas telas e confirme que os dados locais continuam acessíveis.
3. Volte online e confirme sincronização ou aviso de conflito.
4. Repita em um navegador desktop.
5. Teste rede lenta e bloqueio temporário do CDN do Supabase.
6. Navegue por teclado, amplie o zoom e teste leitor de tela/contraste.
7. Confirme que a reflexão do dia é estável durante o mesmo dia, muda no dia seguinte e que o índice 366 aparece em 31 de dezembro de ano bissexto.

## Resultados verificados em 29/11/2026\n\n- [x] Migrações 2, 3 e 4 aplicadas e registradas no Supabase.\n- [x] RLS de SELECT, INSERT e UPDATE conferida diretamente; nenhuma linha órfã em `dojo_profiles`.\n- [x] Persistência de hábitos e sincronização entre sessões/dispositivos aprovadas pelo usuário.\n- [x] Isolamento entre contas aprovado pelo usuário.\n- [x] Exclusão de conta descartável: Edge Function respondeu HTTP 200; consulta direta confirmou ausência do usuário em `auth.users` e do perfil em `dojo_profiles`.\n- [x] GitHub Pages publicado e workflow de validação estática aprovado no commit `b9df30a`.\n- [ ] Proteção contra senhas vazadas: Security Advisor ainda indica desativada; verificar disponibilidade no plano e ativar no painel se elegível.\n\n## H. Critério de conclusão
Registre o resultado de cada etapa como aprovado, reprovado ou bloqueado. Não marque o DOJO como pronto para lançamento público enquanto exclusão de conta, RLS, sincronização, backup, autenticação e PWA não tiverem sido testados no ambiente real.

## Fora do escopo desta versão
Pagamentos, assinaturas, direitos Plus, webhooks e distribuição em lojas permanecem desativados até que a versão gratuita esteja estável e o modelo comercial seja definido.
