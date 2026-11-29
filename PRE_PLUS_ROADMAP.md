# DOJO — Plano de preparação antes do Plus

Este documento define o que precisa estar concluído antes de ativar qualquer cobrança. A versão 2.0 permanece gratuita durante todo o ciclo de validação.

## 1. Fundação e confiabilidade

- [x] Preservar o funcionamento local quando a biblioteca do Supabase não estiver disponível.
- [x] Corrigir a formatação de datas locais para evitar deslocamento de dia por fuso horário.
- [x] Registrar alterações locais pendentes para tentar sincronizá-las após reconexão.
- [x] Serializar gravações agendadas no mesmo aparelho para reduzir gravações fora de ordem.
- [ ] Implementar resolução transacional de conflitos entre aparelhos (controle de versão/concorrência no banco).
- [ ] Testar limites de armazenamento, falhas de rede, sessão expirada e retomada do aplicativo.
- [ ] Definir migrações de dados versionadas e testadas antes de cada atualização.

## 2. Conta, privacidade e segurança

- [x] Manter a configuração do Supabase restrita à interface administrativa.
- [x] Manter as operações de perfil protegidas por RLS e por usuário autenticado.
- [x] Adicionar fluxo de solicitação de recuperação de senha.
- [x] Adicionar campos de frases e lembretes ao esquema sem apagar dados existentes.
- [ ] Reexecutar testes RLS com duas contas independentes depois da atualização do SQL.
- [ ] Implementar exclusão de conta e exclusão dos dados associados, com confirmação clara.
- [ ] Criar política de privacidade, termos de uso e canal de contato/suporte.
- [ ] Documentar retenção, exportação, exclusão e tratamento de dados conforme a LGPD.
- [ ] Revisar a configuração de autenticação, redirecionamentos e proteção contra abuso.

## 3. Experiência central gratuita

- [x] Sequência de coerência baseada em ao menos uma ação registrada no dia.
- [x] Marcos de 3, 7, 15 e 30 dias, sem exigir perfeição.
- [x] Revisão semanal com linguagem abrangente.
- [x] Frases diárias rotativas e dois espaços para frases pessoais.
- [x] Temporizador de foco de cinco minutos dentro da área de metas.
- [x] Lembretes locais de manhã e à noite enquanto o aplicativo está aberto.
- [x] Exportação e restauração de backup JSON com confirmação.
- [ ] Validar acessibilidade, textos, estados vazios, mensagens de erro e navegação em telas pequenas.
- [ ] Decidir, após testes, se lembretes com o app fechado são necessários; isso exige infraestrutura de push.
- [ ] Revisar histórico, edição e exclusão de registros para evitar perda acidental.

## 4. PWA, desempenho e compatibilidade

- [x] Atualizar a versão do cache do service worker.
- [x] Permitir que o aplicativo abra em modo local mesmo quando o módulo remoto do Supabase não carrega.
- [ ] Testar instalação, atualização, modo offline e retorno online no Android e em navegadores desktop.
- [ ] Testar carregamento com conexão lenta e falhas no CDN.
- [ ] Verificar acessibilidade por teclado/leitor de tela e contraste.
- [ ] Definir rotina de backup e recuperação antes de publicar atualizações.

## 5. Preparação comercial do Plus (não ativar ainda)

- [ ] Definir com precisão quais recursos continuam gratuitos e quais serão Plus.
- [ ] Criar tabela/serviço de direitos de acesso (entitlements) validado no servidor; nunca confiar apenas em bloqueios no JavaScript do cliente.
- [ ] Escolher o meio de pagamento e a estratégia de distribuição (web, Play Store e, futuramente, iOS).
- [ ] Implementar compra, renovação, cancelamento, expiração, reembolso e restauração de compra.
- [ ] Implementar webhooks/validação de recibos e tratamento de eventos idempotente.
- [ ] Criar área de gerenciamento da assinatura e suporte a falhas de cobrança.
- [ ] Testar acesso Plus em múltiplos aparelhos e após reinstalação/troca de conta.
- [ ] Definir preço, termos, política de cancelamento e comunicação de benefícios.
- [ ] Não ativar cobrança até todos os testes de segurança, dados e pagamentos passarem.

## 6. Critérios mínimos para liberar o Plus

1. Dois usuários não conseguem ler, alterar ou excluir dados um do outro.
2. Hábitos removidos permanecem removidos após sair, entrar e trocar de aparelho.
3. Diário, metas, revisões, frases e lembretes persistem após reinício.
4. Alterações offline são preservadas e conflitos entre aparelhos têm tratamento explícito.
5. Backup exporta e restaura todos os dados, com validação e confirmação.
6. Login, cadastro, saída e recuperação de senha funcionam no ambiente publicado.
7. O PWA instala, atualiza e abre offline sem corromper dados.
8. Exclusão de conta, privacidade, termos e suporte estão disponíveis.
9. Direitos Plus são validados no servidor e compras podem ser restauradas.
10. Uma rodada de testes fechados não apresenta falhas críticas.

## Situação desta rodada

A interface, o cliente e o esquema SQL receberam alterações na branch `Versao-2.0`. A sintaxe JavaScript e do service worker foi verificada estaticamente e os IDs usados pelo JavaScript foram conferidos contra o HTML. Isso não substitui testes reais no navegador, Android ou Supabase.

**Ação manual necessária antes dos testes de nuvem:** executar o arquivo `schema.sql` atualizado no SQL Editor do projeto Supabase. Depois, testar autenticação, RLS, persistência e sincronização com duas contas e, se possível, dois aparelhos.
