# DOJO 2.1 — Plano de implementação e lançamento

Data de abertura: 29/11/2026  
Branch de trabalho: `Versao-2.0`  
Meta de lançamento público: janeiro de 2027

## Objetivo

Conectar as ferramentas existentes em um ciclo diário de coerência: direção, ação, investigação/adaptação e consciência. Desenvolver em módulos, testar com o criador e amigos, e publicar uma atualização consolidada. Não implementar cobrança, assinatura, paywall ou controle de acesso Plus nesta etapa.

## Auditoria inicial do repositório

Arquivos revisados: `index.html`, `app.js`, `styles.css`, `reflections.js`, `schema.sql`, `sw.js`, `package.json`, `tests/dojo.test.js`, `README.md`, `PRE_PLUS_ROADMAP.md` e `TEST_PLAN_2.0.md`.

### Já existente na 2.0
- Login, logout, recuperação de senha e exclusão de conta por Edge Function.
- Hábitos, marcações diárias, sequência de coerência e marcos.
- Diário com exclusão de registros.
- Metas simples com próxima ação e conclusão.
- Revisão semanal com edição e exclusão.
- 366 reflexões e duas frases pessoais.
- Pomodoro de cinco minutos.
- Backup JSON e restauração com validação básica.
- Sincronização de perfil JSONB por usuário, controle de revisão e escolha manual em conflito.
- PWA/offline básico e lembretes enquanto o app está aberto.

### Lacunas identificadas na auditoria
- Não existe missão diária independente ligada a um objetivo.
- Não existe check-in específico de missão, progresso parcial ou fechamento diário.
- Não existe fluxo estruturado para investigar obstáculos e adaptar/reagendar a missão.
- O código pessoal ainda é majoritariamente conteúdo fixo; não há vínculo entre princípios e ações registradas.
- A linha do tempo de conquistas/aprendizados ainda não existe.
- Metas ainda não possuem etapas, prioridades, prazo e histórico estruturado.
- O backup está na versão 2 e ainda não contempla missões futuras.
- O esquema atual de `dojo_profiles` não possui coluna `daily_missions`.
- Os testes automatizados atuais cobrem coleção de reflexões, IDs do HTML, cache do service worker e alguns requisitos do esquema; ainda não cobrem o comportamento integrado da aplicação no navegador.

## Trabalho iniciado em 29/11/2026

- [x] Auditar os principais arquivos e a estrutura atual de dados.
- [x] Criar `daily-mission.js` como módulo independente de domínio.
- [x] Modelar criação de missão com data, título, ação concreta e vínculo opcional com objetivo.
- [x] Modelar check-ins, investigação de obstáculos, adaptação, reagendamento e fechamento.
- [x] Adicionar testes automatizados para transições e preservação imutável do registro original.
- [x] Integrar o módulo à interface da tela Hoje com criação, check-in, conclusão e investigação/adaptação.
- [ ] Integrar missões ao armazenamento local, backup e sincronização.
- [x] Preparar migração Supabase para persistir missões (aplicação técnica pendente).
- [ ] Testar o fluxo completo no navegador e em duas sessões.

## Modelo funcional da missão

Cada missão diária deverá conter:
- Identificador único, data, título e ação executável.
- Vínculo opcional com uma meta.
- Estado: planejada, em andamento, bloqueada, adaptada, reagendada, concluída ou não concluída.
- Histórico de check-ins.
- Histórico de obstáculos identificados.
- Histórico de adaptações e alterações de data/ação.
- Fechamento com resultado, aprendizado e próximo passo.

Princípio de produto: quando a missão não for cumprida, investigar e adaptar. A experiência deve ajudar a pessoa a entender o motivo e escolher um próximo passo possível, sem punição e sem apagar a responsabilidade pelo compromisso.

## Próximas entregas gratuitas

1. Missão diária e integração com metas.
2. Check-in e progresso parcial.
3. Investigação/adaptação/reagendamento.
4. Fechamento diário e integração com o diário.
5. Linha do tempo e biblioteca de aprendizados.
6. Código pessoal ligado a atitudes.
7. Metas com etapas, prioridades e prazos.
8. Revisão semanal com padrões e sugestões.
9. Retomada após ausência.
10. Notificações em segundo plano somente após infraestrutura e testes reais.
11. Relatórios pessoais básicos.
12. Melhorias de acessibilidade, responsividade, PWA, backup e sincronização.

## Funcionalidades Plus planejadas — sem monetização

- Treinamento físico e calistenia configurável.
- Biblioteca de exercícios, séries, repetições, descanso e histórico.
- Meditação, respiração, mantras, áudios e histórico de sessões.
- Planejamento avançado de projetos e prioridades.
- Relatórios aprofundados e análise de padrões pessoais.
- Assistente inteligente para objetivos, missões e rotinas.
- Jornadas de desenvolvimento de 7, 21 e 30 dias.
- Personalização avançada.

Não criar nesta fase: pagamento, assinatura, paywall, entitlement, bloqueio de recursos ou fluxo de compra.

## Preparação internacional

Preparar arquitetura de localização para português, inglês, espanhol, mandarim simplificado e hindi. Centralizar strings da interface, suportar datas/horários/números localizados, pluralização, textos longos e conteúdo culturalmente adaptado. A tradução integral ocorrerá após estabilização do produto em português.

## Beta fechado e critérios de lançamento

O criador e amigos devem testar:
- Entendimento do aplicativo sem explicação do desenvolvedor.
- Criação de objetivo e missão.
- Check-in, adaptação e fechamento.
- Persistência após reinício.
- Sincronização entre dispositivos e resolução de conflitos.
- Backup e restauração.
- Instalação, atualização e uso offline.
- Acessibilidade e telas pequenas.
- Fluxos de autenticação, privacidade e exclusão de conta.

Não lançar com falhas críticas, perda de dados, problemas de isolamento entre contas ou fluxos legais incompletos. A data de janeiro é uma meta; estabilidade prevalece sobre prazo.

## Pendências técnicas e operacionais já conhecidas
- Teste real de conflito offline simultâneo.
- Testes abrangentes de backup/restauração e arquivos inválidos/grandes.
- Testes PWA/offline/acessibilidade em aparelhos reais.
- Validar redirecionamentos e fluxos de autenticação.
- Definir responsável legal e canal real de suporte/privacidade.
- Revisar Política de Privacidade, Termos e procedimentos LGPD.
- Verificar proteção contra senhas vazadas no Supabase e disponibilidade no plano.


## Atualização de integração — 29/11/2026
- A missão diária está integrada à tela Hoje.
- Criação com título, ação concreta e vínculo opcional com meta.
- Check-in de progresso e conclusão.
- Investigação de obstáculo, contexto, próximo passo e data ajustada.
- Persistência local, sincronização por perfil e backup formato 3.
- Backups antigos continuam aceitos; ao restaurá-los, missões começam vazias.
- Service worker atualizado para armazenar o novo módulo.
- Aplicação da migration e testes integrados ainda precisam ser confirmados antes de declarar a entrega validada.


### Estado confirmado da migration 5
- Migration `dojo_daily_missions` aplicada com sucesso no projeto Supabase.
- Consulta direta confirmou `dojo_schema_migrations.version = 5`.
- Consulta a `information_schema.columns` confirmou `dojo_profiles.daily_missions` como `jsonb` com default `{}`.
- As políticas RLS existentes não foram alteradas por essa migration.
- Ainda faltam testes de uso no navegador, reinício, sincronização entre duas sessões e restauração de backup.
