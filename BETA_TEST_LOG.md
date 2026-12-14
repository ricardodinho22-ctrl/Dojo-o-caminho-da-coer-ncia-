# DOJO 2.5 — Diário de testes beta

Este documento registra os testes realizados na versão 2.5 antes e depois da publicação.

## Regras
- Não registrar senhas, tokens, dados pessoais ou conteúdo privado de usuários.
- Testes destrutivos (especialmente exclusão de conta) somente com conta descartável.
- Registrar dispositivo/navegador, cenário, resultado, evidência e correção.
- Não considerar um teste aprovado sem execução observada.

## Rodada 0 — Preparação
- Data: 14/12/2026
- Branch: dojo-2.5-dev
- Publicação: merge realizado em `Versao-2.0` (commit `3abe5074f13377688623177c76f48b51aec8cc65`); arquivo `index.html` e service worker `dojo-cache-v2-9` confirmados na branch de publicação. A propagação do GitHub Pages ainda precisa ser confirmada no navegador.
- CI do commit de publicação: não foi possível confirmar execução nem status pelo GitHub Actions; testes automatizados ainda não certificados.
- Versão 2.0: substituída na branch de publicação conforme autorização; o histórico Git permite recuperar a versão anterior.

## Checklist pós-publicação
- [ ] Login e logout
- [ ] Sincronização entre sessões/dispositivos
- [ ] Hábitos e marcações diárias
- [ ] Metas antigas e novas, incluindo etapas e prazos
- [ ] Pomodoro: 5, 10, 15 e 25 minutos
- [ ] Sessões concluídas persistidas e sincronizadas
- [ ] Evolução: resumos de 7 e 30 dias
- [ ] Diário, revisões e missões
- [ ] Backup formato 4: exportar e restaurar
- [ ] Compatibilidade com backups formatos 1, 2 e 3
- [ ] PWA: atualização do cache, instalação e modo offline
- [ ] Cache não armazena respostas privadas/API
- [ ] Edição local durante hidratação inicial gera conflito explícito
- [ ] Histórico legado de foco preservado durante sincronização
- [ ] Exclusão de conta com conta descartável e verificação CORS

## Registro de ocorrências

### Publicação inicial
- Merge: concluído; branch `Versao-2.0` contém o código 2.5.
- Verificação do repositório: `index.html` e `sw.js` confirmados na branch de publicação.
- GitHub Pages: propagação ainda não confirmada por acesso externo.
- CI: sem execução/status verificável para o commit de publicação.
- Próximo passo: abrir o endereço oficial no Android, atualizar o PWA e iniciar testes não destrutivos.
