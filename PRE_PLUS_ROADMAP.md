# DOJO — Plano de preparação e lançamento gratuito do Plus

> **Decisão atualizada em 25/12/2026:** os recursos Plus aprovados serão implementados e disponibilizados gratuitamente durante o lançamento e o beta. A cobrança só será considerada depois da validação com usuários. Não implementar pagamentos, assinatura, compra vitalícia, paywall, tabela de entitlements ou bloqueios comerciais durante esta fase. O núcleo gratuito deverá permanecer acessível no futuro. Este plano substitui qualquer frase anterior que sugira adiar a implementação dos próprios recursos Plus até depois do beta.

## 0. Estratégia de lançamento Plus gratuito
- [x] Lançamento e período de testes sem cobrança.
- [x] Todos os recursos Plus que forem incluídos e aprovados no escopo do lançamento ficam desbloqueados para todos.
- [x] Monetização somente após validar estabilidade, uso, custos e interesse dos usuários.
- [ ] Fechar o catálogo exato de recursos Plus do lançamento.
- [ ] Implementar e testar cada módulo Plus antes de anunciá-lo.
- [ ] Após o beta, decidir catálogo pago, preço, assinatura e/ou compra vitalícia.
- [x] Não criar paywall, cobrança, entitlements ou bloqueios comerciais nesta versão.


Este documento acompanha a versão 2.0 na branch `Versao-2.0`. O aplicativo e os recursos Plus incluídos no lançamento permanecem gratuitos durante a validação; a cobrança só será considerada depois do beta e da aprovação dos critérios mínimos.

## 1. Fundação e confiabilidade
- [x] Funcionamento local quando a biblioteca Supabase não estiver disponível.
- [x] Datas locais sem deslocamento por fuso horário.
- [x] Registro de alterações locais pendentes.
- [x] Fila de gravação serializada no mesmo aparelho.
- [x] Controle otimista de concorrência com coluna `revision` e escolha explícita diante de conflito entre aparelhos.
- [x] Retentativa de sincronização quando a conexão retorna ou o app volta ao primeiro plano.
- [x] Tabela de migrações versionadas (`dojo_schema_migrations`) e versão de esquema 2.
- [x] Executar a migração atualizada no Supabase; versões 2, 3 e 4 constam no histórico.\n- [x] Testar persistência e sincronização entre duas sessões/dispositivos (aprovado pelo usuário).\n- [ ] Testar conflitos reais com edições offline simultâneas em dois aparelhos.
- [ ] Testar limites reais de armazenamento, falhas de rede, sessão expirada e retomada.

## 2. Conta, privacidade e segurança
- [x] Configuração técnica do Supabase restrita à interface administrativa.
- [x] Operações de perfil protegidas por RLS por usuário.
- [x] Solicitação de recuperação de senha.
- [x] Campos de frases e lembretes no esquema.
- [x] Interface de exclusão de conta e Edge Function autenticada no repositório.
- [x] Páginas iniciais de Política de Privacidade e Termos de Uso.
- [x] Executar `schema.sql`; RLS de SELECT, INSERT e UPDATE conferida diretamente no banco.\n- [x] Testar isolamento entre duas contas independentes (aprovado pelo usuário).
- [x] Secret de servidor funcional, Edge Function `delete-account` publicada e autenticada.\n- [x] Exclusão testada com conta descartável; HTTP 200 e ausência confirmada do usuário em `auth.users` e do perfil em `dojo_profiles`.
- [ ] Definir responsável legal e canal real de contato/suporte/privacidade.
- [ ] Revisão jurídica dos textos e confirmação dos procedimentos LGPD.
- [ ] Revisar redirecionamentos de autenticação, confirmação de e-mail, limites e proteção contra abuso no Supabase.\n- [ ] Ativar proteção contra senhas vazadas se disponível no plano Supabase; o Security Advisor ainda aponta essa proteção como desativada.

## 3. Experiência central gratuita
- [x] Sequência de coerência com ação diária e marcos 3, 7, 15 e 30 dias.
- [x] Revisão semanal com perguntas abrangentes.
- [x] 366 reflexões originais, indexadas por dia do ano e incluindo ano bissexto.
- [x] Duas frases pessoais no Código Pessoal.
- [x] Temporizador de foco de cinco minutos.
- [x] Lembretes locais enquanto o aplicativo está aberto.
- [x] Exportação e restauração de backup JSON com validação básica e versão.
- [x] Exclusão individual de registros do diário.
- [x] Edição e exclusão de revisões semanais com confirmação.
- [ ] Testar exportação/restauração com dados reais e arquivos inválidos/grandes.
- [ ] Validar estados vazios, mensagens de erro e navegação em aparelhos pequenos.
- [x] Decisão desta versão: não implementar push com app fechado até haver demanda comprovada; manter lembretes locais com o app aberto.

## 4. PWA, desempenho e acessibilidade
- [x] Cache versionado e atualização do service worker.
- [x] Modo local quando o módulo remoto do Supabase falha.
- [x] Cache das reflexões e páginas legais.
- [x] Melhorias iniciais de foco por teclado, rótulos acessíveis e respeito a movimento reduzido.
- [ ] Testar instalação, atualização, modo offline e retorno online no Android e em navegadores desktop.
- [ ] Testar conexão lenta, CDN indisponível e sessão expirada.
- [ ] Testar leitor de tela, navegação por teclado, contraste e zoom em aparelho real.
- [ ] Definir rotina operacional de backup e recuperação antes de cada publicação.

## 5. Monetização futura — intencionalmente não implementada
- [ ] Após o beta, definir precisamente os recursos permanentemente gratuitos e os recursos pagos.
- [ ] Após o beta, criar entitlements validados no servidor.
- [ ] Após o beta, escolher pagamento e distribuição (web/Play Store; iOS futuramente).
- [ ] Após o beta, implementar compra, renovação, cancelamento, expiração, reembolso e restauração.
- [ ] Após o beta, implementar webhooks/validação de recibos e idempotência.
- [ ] Após o beta, criar gerenciamento de assinatura e suporte de cobrança.
- [ ] Após o beta, testar direitos Plus entre aparelhos, reinstalações e troca de conta.
- [ ] Após o beta, definir preço, termos comerciais e política de cancelamento.
- [x] Não ativar cobrança nesta versão de validação; os recursos Plus incluídos no lançamento ficam abertos a todos.

## 6. Critérios mínimos antes de liberar o Plus
1. Dois usuários não conseguem ler, alterar ou excluir dados um do outro.
2. Hábitos removidos permanecem removidos após login e troca de aparelho.
3. Diário, metas, revisões, frases e lembretes persistem após reinício.
4. Alterações offline são preservadas e conflitos entre aparelhos são apresentados sem sobrescrita silenciosa.
5. Backup exporta e restaura todos os dados com validação e confirmação.
6. Login, cadastro, saída e recuperação funcionam no ambiente publicado.
7. PWA instala, atualiza e abre offline sem corromper dados.
8. Exclusão de conta, privacidade, termos e suporte estão operacionais.
9. Direitos Plus são validados no servidor e compras podem ser restauradas.
10. Testes fechados não apresentam falhas críticas.

## Situação desta rodada
Implementado no GitHub na branch `Versao-2.0`: coleção de 366 reflexões, controle de concorrência, escolhas de resolução de conflito, exclusão de conta via Edge Function, páginas iniciais legais, edição/exclusão de revisões, validação/versionamento básico de backup, melhorias de acessibilidade e atualização do PWA.

A sintaxe JavaScript do aplicativo e do módulo de reflexões foi verificada estaticamente, a coleção foi executada para confirmar 366 textos distintos e os IDs referenciados no JavaScript foram conferidos contra o HTML. Isso não substitui testes reais no navegador, Android ou Supabase.

**Verificações concluídas nesta rodada (29/11/2026):** projeto Supabase ativo; migrações 2, 3 e 4 registradas; políticas RLS confirmadas; nenhuma linha órfã em `dojo_profiles`; sincronização entre sessões, isolamento de contas e persistência aprovados pelo usuário; Edge Function `delete-account` publicada e exclusão real de conta descartável confirmada no banco; GitHub Pages e validação automatizada aprovados no commit `b9df30a`.\n\n**Pendências antes de lançamento público/Plus:** testar conflitos offline simultâneos, backup/restauração e arquivos inválidos/grandes, rede/sessão expirada, PWA/offline/acessibilidade em aparelhos reais, URLs e fluxos de autenticação, contato de suporte/privacidade e revisão jurídica. O Security Advisor também aponta proteção contra senhas vazadas desativada; verificar disponibilidade do recurso no plano Supabase e ativá-lo no painel se possível.


## Atualização de estratégia — 25/12/2026
O usuário aprovou o modelo **Plus gratuito durante o lançamento e os testes; cobrança somente depois**. Portanto, os recursos Plus candidatos devem ser implementados antes/durante a fase de preparação do lançamento, ficar acessíveis a todos os usuários durante o beta e ser avaliados com dados de uso. A monetização será uma fase posterior e separada. Não restringir recursos nem dados retroativamente sem comunicação e decisão explícita.
