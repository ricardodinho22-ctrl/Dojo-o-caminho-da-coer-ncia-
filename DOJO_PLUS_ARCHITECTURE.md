# DOJO Plus — Arquitetura futura (sem ativação comercial)

## Princípios

- O DOJO 2.5 permanece gratuito e não contém cobrança, assinatura, compra vitalícia, paywall ou bloqueio comercial.
- O Plus só será implementado depois da validação técnica e do beta fechado.
- A decisão de acesso nunca poderá depender apenas de um booleano ou de código no navegador.
- Dados pessoais permanecem isolados por usuário e protegidos por RLS.
- A perda de conectividade não pode apagar dados nem transformar o usuário em assinante ou não assinante de forma incorreta.

## Catálogo inicial de recursos candidatos

| Área | Gratuito (base) | Plus futuro (candidato) |
|---|---|---|
| Hábitos | Hábitos, checks e sequência de coerência | Modelos avançados e rotinas especializadas |
| Objetivos | Metas, etapas, prioridades e prazos | Planejamento avançado de projetos |
| Foco | Pomodoro e histórico | Relatórios e análises aprofundadas |
| Evolução | Linha do tempo e resumos básicos | Análises de padrões e jornadas |
| Corpo | Registro geral de hábitos | Calistenia, séries, repetições e histórico |
| Mente | Diário e reflexão | Meditação, respiração, mantras e áudios |

O catálogo é uma hipótese de produto, não uma definição final de paywall.

## Modelo técnico futuro

1. Criar tabela de entitlements por usuário, com identificador de produto, estado, origem, início, expiração e referência de transação.
2. Bloquear escrita direta de entitlements pelo cliente; apenas funções confiáveis de servidor poderão conceder ou revogar direitos.
3. Criar validação de recibos/compra e webhooks idempotentes.
4. Normalizar estados: active, grace_period, canceled, expired, refunded e revoked.
5. Suportar assinatura recorrente e compra vitalícia como produtos distintos.
6. Garantir restauração de compra e sincronização entre dispositivos.
7. Aplicar políticas RLS para leitura apenas dos direitos do próprio usuário; escrita exclusivamente por função de servidor.
8. Manter um modo de tolerância a falhas para que indisponibilidade do serviço de billing não corrompa dados gratuitos.
9. Registrar auditoria de alterações de entitlement sem armazenar dados de pagamento sensíveis.

## Fluxos que precisarão de teste

- Nova compra, renovação, cancelamento, expiração, reembolso e chargeback.
- Compra vitalícia e restauração após reinstalação.
- Troca de dispositivo e troca de conta.
- Webhooks duplicados, fora de ordem ou atrasados.
- Usuário offline durante mudança de estado.
- Falha no provedor de pagamento.
- Exclusão de conta e tratamento de direitos/obrigações remanescentes.

## Não implementar antes do beta

- Integração com gateway ou lojas.
- Tabela de entitlement em produção.
- Feature flags que escondam recursos gratuitos.
- Tela de paywall ou fluxo de compra.
- Preço final. O valor de referência de R$5/mês continua sujeito a validação.
