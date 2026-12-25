# DOJO Plus — lançamento gratuito e monetização posterior

## Decisão de produto

O DOJO Plus será lançado com os recursos Plus disponíveis gratuitamente durante o lançamento e todo o período de testes/beta. Depois de validar estabilidade, uso, custos e interesse dos usuários, será introduzida a monetização em uma etapa posterior.

Durante a fase gratuita:
- Nenhuma cobrança, assinatura, compra vitalícia, paywall ou bloqueio comercial.
- Todos os recursos Plus incluídos no pacote de lançamento ficam acessíveis a todos os usuários.
- Não criar uma falsa tela de assinatura, trial ou aviso de cobrança futura que confunda o usuário.
- Preservar o núcleo gratuito mesmo quando a monetização for introduzida.
- Não migrar usuários nem restringir dados quando o modelo comercial for ativado no futuro.

## Catálogo de produto candidato

| Área | Núcleo gratuito permanente | Recursos Plus (gratuitos no lançamento e beta) |
|---|---|---|
| Hábitos | Hábitos, checks e sequência de coerência | Modelos avançados e rotinas especializadas |
| Objetivos | Metas, etapas, prioridades e prazos | Planejamento avançado de projetos |
| Foco | Pomodoro e histórico | Relatórios e análises aprofundadas |
| Evolução | Linha do tempo e resumos básicos | Análises de padrões e jornadas |
| Corpo | Registro geral de hábitos | Calistenia, treinos, séries, repetições e histórico |
| Mente | Diário e reflexão | Meditação, respiração, mantras e áudios |

O catálogo será refinado durante o beta. Nenhum item deve ser anunciado como disponível antes de estar implementado, testado e acessível na interface.

## Estratégia técnica por fase

### Fase A — construir e lançar gratuitamente
1. Implementar os módulos Plus aprovados e integrá-los à experiência DOJO.
2. Manter todos os módulos desbloqueados para todas as contas.
3. Persistir dados localmente, separados por conta, com validação de backup; habilitar sincronização apenas depois de validar schema/RLS e migration.
4. Testar em Android, desktop, modo offline e múltiplas contas.
5. Não criar tabela de entitlement, controle de acesso comercial, integração de pagamentos ou paywall nesta fase.

#### Estado técnico atual da primeira fatia (25/12/2026)
- Calistenia, práticas textuais, projetos e relatórios 7/30/90 já possuem primeira implementação funcional.
- Os dados Plus ficam locais, separados por usuário/aparelho, e são incluídos no backup v5.
- A migration v7 está preparada, mas não aplicada; sincronização Plus permanece desativada enquanto o acesso SQL administrativo e o schema/RLS não forem confirmados.
- O CI atual registra 45/45 testes aprovados. Testes manuais em Android/desktop, backup/restore e isolamento Plus entre contas continuam pendentes.

## Fase B — validar o beta
- Observar estabilidade, uso real, retenção, custos de infraestrutura e feedback.
- Corrigir problemas antes de decidir quais recursos permanecem gratuitos ou passam a integrar o Plus pago.
- Comunicar com antecedência qualquer mudança futura de acesso; não bloquear dados já criados.

### Fase C — monetizar depois da validação
1. Definir catálogo final, preço e termos comerciais.
2. Escolher distribuição e pagamento (web/Play Store; iOS futuramente).
3. Criar entitlements por usuário, com identificador de produto, estado, origem, início, expiração e referência de transação.
4. Bloquear escrita direta de entitlements pelo cliente; apenas funções confiáveis de servidor poderão conceder ou revogar direitos.
5. Implementar validação de recibos/compra e webhooks idempotentes.
6. Normalizar estados: active, grace_period, canceled, expired, refunded e revoked.
7. Suportar assinatura recorrente e compra vitalícia como produtos distintos, caso ambos sejam aprovados.
8. Garantir restauração de compra e sincronização entre dispositivos.
9. Aplicar políticas RLS para leitura apenas dos direitos do próprio usuário; escrita exclusivamente por função de servidor.
10. Manter modo de tolerância a falhas para que indisponibilidade do serviço de billing não corrompa dados gratuitos.
11. Registrar auditoria de alterações de entitlement sem armazenar dados de pagamento sensíveis.

## Recursos candidatos para o pacote Plus

- Calistenia/treino estruturado: planos, exercícios, séries, repetições, descanso e histórico.
- Meditação e respiração: práticas guiadas, temporizadores e mantras.
- Áudios de mantra/meditação: catálogo com conteúdo próprio ou devidamente licenciado.
- Planejamento avançado: jornadas e projetos com etapas.
- Relatórios aprofundados: tendências pessoais, consistência e padrões, sem rankings ou comparação entre usuários.

## Fluxos que precisarão de teste antes da monetização

- Nova compra, renovação, cancelamento, expiração, reembolso e chargeback.
- Compra vitalícia e restauração após reinstalação.
- Troca de dispositivo e troca de conta.
- Webhooks duplicados, fora de ordem ou atrasados.
- Usuário offline durante mudança de estado.
- Falha no provedor de pagamento.
- Exclusão de conta e tratamento de direitos/obrigações remanescentes.

## Limites e proteção de dados

- Decisão de acesso futuro nunca poderá depender apenas de um booleano ou de código no navegador.
- Dados pessoais permanecem isolados por usuário e protegidos por RLS.
- Perda de conectividade não pode apagar dados nem alterar indevidamente direitos de acesso.
- Recursos gratuitos e dados gerados por eles devem continuar acessíveis mesmo se o serviço comercial estiver indisponível.
- Não usar conteúdo de terceiros em áudios sem licença adequada.

## Decisões ainda não tomadas

- Preço final. R$5/mês foi apenas uma referência preliminar, não uma oferta aprovada.
- Se haverá assinatura recorrente, compra vitalícia ou ambas.
- Quais recursos candidatos ficarão permanentemente gratuitos e quais poderão ser pagos após o beta.
- Data de início de qualquer cobrança.

**Estado atual:** estratégia aprovada: recursos Plus serão disponibilizados gratuitamente durante lançamento e beta; cobrança somente após validação. Isso não significa que todos os recursos candidatos já estejam implementados.
