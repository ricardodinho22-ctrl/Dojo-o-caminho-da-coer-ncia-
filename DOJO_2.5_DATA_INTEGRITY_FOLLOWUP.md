# DOJO 2.5 — Correção de integridade na sincronização

## Problema identificado
Instalações atualizadas a partir de uma versão anterior podem ter um snapshot local pendente de sincronização que não contém o campo `focusSessions`. A normalização antiga transformava a ausência do campo em uma lista vazia. Se esse snapshot fosse enviado antes de carregar o histórico remoto, poderia substituir sessões de foco já existentes na nuvem por `[]`.

## Correção aplicada em `dojo-2.5-dev`
- O estado local agora registra se o snapshot realmente contém `focusSessions`.
- Quando existe sincronização pendente e o snapshot local é legado, o DOJO recupera primeiro `focus_sessions` do perfil remoto, grava a versão local já migrada e só então continua a sincronização.
- Quando o campo existe no snapshot local, o histórico local é preservado como antes.
- O estado é marcado como migrado ao salvar ou carregar dados da nuvem.
- Nenhum dado do usuário foi alterado manualmente no banco durante esta correção.

## Teste automatizado
Foi adicionado um teste estático para garantir a presença da proteção e a ordem de hidratação antes de `cloudSave()`. A suíte contém agora 23 testes declarados.

## Limite de validação
O GitHub não retornou uma execução de Actions associada aos commits desta correção nesta verificação. Portanto, não afirmamos que os 23 testes foram executados após a alteração. A validação em navegador/Android e a simulação de uma conta com sincronização pendente continuam necessárias antes de publicar a versão.
