# DOJO 2.5 — Correção de integridade na sincronização

## Problema identificado
Instalações atualizadas a partir de uma versão anterior podem ter um snapshot local pendente de sincronização que não contém o campo `focusSessions`. A normalização antiga transformava a ausência do campo em uma lista vazia. Se esse snapshot fosse enviado antes de carregar o histórico remoto, poderia substituir sessões de foco já existentes na nuvem por `[]`.

## Correção aplicada em `dojo-2.5-dev`
- O estado local agora registra se o snapshot realmente contém `focusSessions`.
- Quando existe sincronização pendente e o snapshot local é legado, o DOJO recupera primeiro `focus_sessions` do perfil remoto, grava a versão local já migrada e só então continua a sincronização.
- Quando o campo existe no snapshot local, o histórico local é preservado como antes.
- A presença do campo não é marcada por salvamentos genéricos. Ela passa a ser verdadeira ao carregar dados da nuvem, importar backup ou concluir uma nova sessão de foco.
- Nenhum dado do usuário foi alterado manualmente no banco durante esta correção.

## Teste automatizado
Foi adicionado um helper puro e um teste comportamental que verifica a preservação do histórico remoto para snapshots legados e do histórico local quando o campo já existe. O teste de integração estática também verifica a ordem da hidratação antes de `cloudSave()`. A validação de backup agora rejeita timestamps inválidos em metas e etapas. A suíte contém agora 25 testes declarados.

## Limite de validação
O GitHub não retornou uma execução de Actions associada aos commits desta correção nesta verificação. Portanto, não afirmamos que os 23 testes foram executados após a alteração. A validação em navegador/Android e a simulação de uma conta com sincronização pendente continuam necessárias antes de publicar a versão.


## Verificação complementar
A última alteração dos testes corrigiu a expectativa estática para refletir o helper de migração. A consulta ao GitHub não retornou execução de Actions nem status de checks para o commit mais recente. Portanto, a correção está no código da branch, mas a suíte ainda precisa ser executada em CI ou localmente antes de aprovação.


## Segunda proteção: hidratação inicial da nuvem
Foi adicionado `cloudReady` para impedir que qualquer escrita seja enviada antes de o perfil remoto ser lido. A proteção cobre não apenas sessões de foco, mas todos os dados do perfil. Ela só é liberada após a leitura bem-sucedida e a reconciliação do snapshot pendente, ou após confirmar que a conta ainda não tem perfil remoto.

Um teste estático verifica a barreira. A suíte declara agora 26 testes; a execução após estas alterações ainda não foi confirmada pelo GitHub Actions.


## Terceira proteção: edição durante a leitura inicial
A rotina de carregamento agora registra se já havia sincronização pendente antes de consultar a nuvem e guarda um snapshot local inicial. Se o usuário editar enquanto a consulta está em andamento, o DOJO detecta a mudança e abre o conflito explícito, em vez de sobrescrever os dados locais ou enviar automaticamente um snapshot potencialmente incompleto.

Quando a leitura remota termina sem edição concorrente, a chave pendente antiga é removida para não provocar sobrescrita em uma sessão futura. A suíte declara agora 27 testes; ainda falta confirmar a execução em CI.


## Sessões concluídas durante a hidratação
Se o usuário concluir uma sessão de foco enquanto os dados ainda estão sendo carregados, a migração de um snapshot legado combina essa sessão nova com o histórico remoto e remove duplicatas pelo ID. O campo local não é marcado como existente antes da hidratação terminar, evitando que a sessão recém-criada esconda o fato de que o snapshot original era antigo.
