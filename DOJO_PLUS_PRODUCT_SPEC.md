# DOJO Plus — especificação funcional do pacote gratuito de lançamento

**Estado:** especificação para implementação; não representa funcionalidades já disponíveis.
**Versão-alvo:** DOJO 2.5 / Plus beta.
**Estratégia comercial:** todos os módulos deste pacote ficam desbloqueados e gratuitos durante lançamento e beta. Não implementar billing, assinatura, compra vitalícia, paywall, entitlement ou bloqueio.

## Princípios de produto

- Coerência entre pensamento, palavra e ação; evolução individual, sem ranking ou comparação.
- Acolhimento quando a pessoa não consegue cumprir um plano; investigar o obstáculo e oferecer um próximo passo viável.
- O aplicativo deve apoiar ações fora da tela, não maximizar tempo de uso.
- Descanso, adaptação e retomada fazem parte da disciplina.
- Recursos precisam funcionar localmente/offline e sincronizar sem misturar contas.
- Nenhum recurso é anunciado como pronto antes de código, testes, persistência, backup e interface estarem validados.

## 1. Corpo — calistenia e treinos estruturados

### Escopo funcional
- Catálogo inicial de exercícios com peso corporal e instruções textuais simples.
- Rotinas editáveis por objetivo e disponibilidade, com dias de treino e descanso.
- Exercícios organizados em séries, repetições ou duração, com intervalo de descanso.
- Checkboxes por série/exercício para marcar a execução.
- Temporizador opcional de descanso.
- Registro de treino concluído, data, exercícios realizados e observações pessoais.
- Histórico individual e opção de repetir/adaptar uma sessão anterior.
- Opção de pular, reduzir ou interromper uma sessão sem penalidade.

### Regras
- Não prescrever carga, diagnóstico ou tratamento.
- Não prometer resultados físicos.
- Incluir orientação para adaptar ou interromper em caso de dor/desconforto e respeitar descanso.
- Não exigir equipamento; rotinas iniciais devem priorizar peso corporal.
- O usuário controla frequência, volume e progressão.

### Critérios de aceite
- Criar, editar e excluir rotina sem apagar histórico concluído.
- Marcar e desmarcar séries; concluir parcialmente ou integralmente.
- Persistir localmente, sobreviver a reinício e sincronizar com a mesma conta.
- Exportar e restaurar rotinas e histórico pelo backup.
- Dados inválidos ou de outra conta não podem contaminar o perfil.

## 2. Mente — meditação, respiração e mantras

### Escopo funcional
- Temporizador de prática com duração escolhida pelo usuário.
- Exercícios de respiração guiada por ritmo visual/textual, com opções suaves e sem retenções obrigatórias.
- Práticas de atenção plena e reflexão silenciosa.
- Espaço para mantras/frases pessoais definidos pelo usuário.
- Histórico opcional de práticas, com duração e nota pessoal.
- Lembretes integrados às preferências já existentes, sem notificações intrusivas.

### Áudio e direitos
- Áudios só entram no pacote quando forem originais ou houver licença adequada.
- Na ausência de áudio original/licenciado, oferecer temporizador e instruções textuais; não simular ou prometer catálogo de áudio.
- Não incorporar música protegida de terceiros.

### Regras
- Não apresentar meditação como tratamento de saúde.
- Permitir pausar/sair imediatamente.
- Não impor respiração intensa, desconfortável ou retenção prolongada.
- Nenhum streak punitivo.

### Critérios de aceite
- Iniciar, pausar, retomar e encerrar prática.
- Temporizador não deve registrar uma sessão concluída se for cancelada.
- Salvar somente dados escolhidos pelo usuário.
- Persistir, sincronizar e entrar no backup sem perder compatibilidade.

## 3. Direção — planejamento avançado

### Escopo funcional
- Projetos/jornadas com título, intenção, descrição opcional, prioridade e data-alvo opcional.
- Etapas e tarefas menores com estado pendente/concluído.
- Próxima ação concreta em destaque.
- Possibilidade de relacionar projeto a uma meta existente, sem duplicar a meta.
- Possibilidade de converter uma tarefa em missão diária.
- Revisão do projeto: manter, adaptar, pausar ou encerrar.
- Histórico de alterações relevantes e encerramento.

### Regras
- Evitar criar uma segunda estrutura redundante de metas.
- Uma tarefa não concluída deve permitir investigação e adaptação, sem linguagem de fracasso.
- Prazos são opcionais; não gerar alertas excessivos.

### Critérios de aceite
- Criar/editar/pausar/retomar/encerrar projeto.
- Criar e concluir etapas; manter histórico.
- Integrar metas e missões sem duplicação.
- Validar datas e limites de texto.
- Persistir, sincronizar e restaurar integralmente.

## 4. Evolução — relatórios aprofundados

### Escopo funcional
- Visões pessoais de 7, 30 e 90 dias.
- Tendências de hábitos, missões, foco, práticas de respiração/meditação, treinos e projetos.
- Mostrar volume e consistência com contexto, não notas de valor pessoal.
- Destacar padrões observáveis e oferecer uma pergunta/reflexão ou próximo passo.
- Permitir períodos sem atividade e descanso sem rotular a pessoa negativamente.
- Não inferir diagnósticos, personalidade ou estado emocional.

### Critérios de aceite
- Cálculos reproduzíveis a partir dos registros existentes.
- Datas locais corretas e proteção contra datas impossíveis.
- Nenhuma comparação entre usuários.
- Não inventar dados ausentes nem interpretar ausência de registro como ausência de ação.
- Privacidade e isolamento por conta.

## 5. Dados, compatibilidade e sincronização

- Definir um objeto versionado de dados Plus, validado integralmente antes de aplicar ao estado.
- No beta atual, persistir localmente em chave separada por conta e incluir no backup JSON v5.
- A sincronização Supabase é uma etapa futura: só habilitar após confirmar schema/RLS, aplicar a migration aditiva v7 e testar conflitos/troca de conta.
- Atualizar backup com versão compatível; backups antigos devem ser aceitos com valores padrão seguros.
- Importação deve validar o objeto completo antes de substituir dados; falha de armazenamento não pode deixar estado parcial.
- Conflitos entre dispositivos devem permanecer explícitos; nunca sobrescrever silenciosamente.
- O service worker só deve cachear arquivos estáticos, nunca dados privados/API.
- Nenhum dado de treino, prática ou projeto pode ser usado para ranking.

## 6. Interface e acessibilidade

- Manter identidade visual escura e componentes consistentes.
- Formulários, seletores e menus com contraste adequado.
- Estados vazios com orientação prática.
- Teclado, leitores de tela, foco visível, ampliação e movimento reduzido.
- Controles de temporizador acessíveis e com rótulos claros.
- Layout responsivo para Android e desktop.

## 7. Lançamento gratuito e monetização futura

Durante o lançamento e todo o beta:
- todos os recursos implementados deste pacote ficam acessíveis a todos;
- não há cobrança, trial, anúncios de cobrança, assinatura, compra vitalícia, paywall ou bloqueio;
- não há tabelas de entitlements nem integração de pagamentos.

Depois do beta, uma decisão separada poderá definir preço, catálogo e modelo comercial. O núcleo gratuito será preservado e os dados criados não poderão ser bloqueados ou perdidos por mudança de plano.

## Ordem de implementação

1. Fechar auditoria de integridade, backup, sync e segurança do núcleo.
2. Construir o modelo de dados Plus e testes puros de validação.
3. Implementar calistenia e histórico.
4. Implementar temporizadores de meditação/respiração e mantras textuais.
5. Implementar projetos/jornadas integrados às metas e missões.
6. Implementar relatórios 7/30/90 dias.
7. Integrar UI, persistência local, backup e PWA; integrar nuvem somente após validar schema/RLS e migration.
8. Rodar CI completo e beta manual Android/desktop.
9. Publicar somente após resolver bloqueios de segurança, banco, CORS e documentação legal.

**Nota:** esta especificação é um escopo de trabalho, não uma declaração de que os módulos já existem no aplicativo.


## Estado da implementação — 25/12/2026

Primeira fatia funcional integrada na branch candidata:
- Calistenia: criar rotinas, registrar séries/repetições/tempo e histórico local.
- Mente: registrar meditação silenciosa, respiração consciente e mantras textuais. Ainda sem temporizador guiado ou áudio.
- Planejamento: projetos, intenção, prazo opcional, etapas, pausa/retomada.
- Relatórios: indicadores pessoais de 7/30/90 dias a partir dos registros Plus.
- Backup: formato v5 inclui dados Plus e valida a estrutura antes de restaurar.
- PWA: módulo Plus incluído na allowlist do service worker; cache elevado para v2-12.

Limitações e pendências:
- Dados Plus são locais e separados por conta/aparelho; a sincronização cloud ainda não está ativada.
- Migration aditiva versão 7 preparada, mas não aplicada. Só ativar o campo plus_data no payload após validar schema/RLS e executar migration no Supabase.
- Sem áudio, pois nenhum ativo original/licenciado foi fornecido.
- Temporizador de prática, temporizador de descanso, vinculação de tarefas a metas/missões e relatórios ampliados seguem como melhorias beta.
- A implementação não substitui testes reais em Android/desktop, backup/restore, acessibilidade e isolamento local Plus entre contas.
- Foi corrigida regressão em que hidratação do perfil cloud podia esvaziar Plus local; normalização agora recebe e preserva o snapshot Plus local, com teste de regressão aprovado no CI #299/#300.
