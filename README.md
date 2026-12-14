# DOJO — Caminho da Coerência · Desenvolvimento 2.5

Aplicativo web instalável (PWA) para registrar compromissos, refletir sobre escolhas e acompanhar a própria evolução. O princípio central é coerência entre pensamento, palavra e ação — sem ranking e sem exigência de perfeição.

> **Disciplina é coerência.**

## Recursos existentes e evolução 2.5

- Painel diário com hábitos, compromissos personalizados e missão diária.
- Check-ins, investigação de obstáculos, adaptação, reagendamento e encerramento de missões.
- Sequência de coerência com marcos de 3, 7, 15 e 30 dias.
- Diário pessoal, revisões semanais e objetivos.
- Metas com prioridade, prazo opcional e etapas acompanháveis.
- Pomodoro configurável de 5, 10, 15 e 25 minutos.
- Histórico de sessões de foco salvo localmente e sincronizado no perfil.
- Linha do tempo individual com hábitos, reflexões, metas, missões e foco.
- Resumos pessoais dos últimos 7 e 30 dias, sem ranking ou comparação com outras pessoas.
- 366 reflexões originais e duas frases pessoais no Código.
- Lembretes locais enquanto o aplicativo está aberto.
- Login por e-mail/senha, recuperação de senha, sincronização e detecção de conflitos entre aparelhos.
- Armazenamento local, funcionamento offline e exportação/restauração JSON (backup v4; formatos anteriores aceitos).
- PWA com cache restrito aos arquivos estáticos do próprio aplicativo, páginas legais e recursos básicos de acessibilidade.

## Tecnologias

- HTML, CSS e JavaScript ES Modules.
- PWA / Service Worker.
- GitHub Pages.
- Supabase Auth e PostgreSQL.
- Row Level Security (RLS).

## Publicar e instalar

Hospede os arquivos em HTTPS (GitHub Pages, Netlify ou Vercel). No Android, abra a URL no Chrome e escolha **Instalar app** ou **Adicionar à tela inicial**. O projeto é um PWA, não um APK nativo nem um app publicado na Play Store.

**Atenção:** a branch `dojo-2.5-dev` é ambiente de desenvolvimento. Não configure o GitHub Pages de produção para publicar esta branch antes da conclusão do beta e da revisão final.

## Configurar o Supabase

1. Abra o projeto Supabase usado pelo DOJO.
2. O esquema atual inclui `dojo_profiles.focus_sessions` para histórico de foco. A migration `dojo_focus_sessions` foi aplicada no projeto conectado e registrada como versão 6 em `dojo_schema_migrations`.
3. Confirme em Authentication que o login por e-mail está habilitado e ajuste a confirmação de e-mail conforme desejar.
4. Configure as URLs permitidas de redirecionamento para o endereço publicado do DOJO.
5. Teste criação de conta, login, saída, recuperação de senha e sincronização com contas descartáveis.
6. Use somente a chave pública publishable/anon no cliente. Nunca coloque `service_role` ou uma chave secret no aplicativo.

A tabela `dojo_profiles` mantém uma linha por usuário e as políticas RLS restringem leitura, inserção e atualização à própria conta. A proteção efetiva dos dados depende das políticas do Supabase, não de controles visuais no cliente.

## Dados, backup e sincronização

- Sem conexão com a nuvem, os dados ficam no armazenamento local do aparelho/navegador.
- Exporte backups JSON periodicamente, especialmente antes de atualizar ou trocar de aparelho.
- O backup v4 inclui hábitos, marcações, diário, metas, revisões, missões, frases, lembretes e sessões de foco.
- A restauração valida estrutura, tipos, datas, limites e compatibilidade antes de substituir o estado.
- O controle de revisão otimista apresenta conflitos para escolha explícita; ainda é necessário repetir testes de edições offline simultâneas em dois aparelhos.
- Notificações com o aplicativo fechado não fazem parte desta rodada; os lembretes atuais dependem de o DOJO permanecer aberto.

## Testar localmente

Os módulos ES e o PWA precisam de HTTP(S); não abra `index.html` diretamente.

```bash
python -m http.server 8000
```

Abra `http://localhost:8000`.

## Segurança e pendências conhecidas

- A Edge Function `delete-account` foi republicada no Supabase como versão 4, com CORS restrito ao domínio GitHub Pages confirmado (`https://ricardodinho22-ctrl.github.io`) e origens locais de desenvolvimento, mantendo `verify_jwt=true`. A implantação foi confirmada pela API; ainda falta teste funcional de preflight e exclusão com uma conta descartável.
- O Security Advisor informa que a proteção contra senhas vazadas está desativada. A documentação do Supabase indica disponibilidade no plano Pro ou superior; verificar o plano antes de habilitar.
- A tabela interna `dojo_schema_migrations` permanece sem políticas RLS e sem privilégios para `anon`/ `authenticated`, intencionalmente privada.
- Testes em CI não substituem testes manuais no Android, desktop, leitor de tela, offline, login real e conflito multi-dispositivo.
- `privacy.html` e `terms.html` ainda precisam de revisão legal, responsável e canal de suporte/privacidade confirmados.

## DOJO Plus

A versão 2.5 prepara a evolução arquitetural, mas não ativa cobrança, assinatura, compra vitalícia, paywall ou bloqueio de recursos. Recursos futuros considerados: calistenia, meditação/mantras, planejamento avançado e relatórios aprofundados.

## Testes

- `npm test` executa os testes automatizados do projeto.
- GitHub Actions valida sintaxe JavaScript e executa a suíte na branch `dojo-2.5-dev`.
- Consulte `DOJO_2.5_SCOPE.md`, `DOJO_2.5_AUDIT_LOG.md` e `TEST_PLAN_2.5.md` para escopo, decisões, riscos e roteiro de validação. `DOJO_PLUS_ARCHITECTURE.md` registra a preparação comercial futura sem ativação, e `I18N_ROADMAP.md` registra o plano de internacionalização ainda pendente.

## Estado atual

A branch de desenvolvimento contém melhorias de segurança do cache, dependência Supabase fixada, validação robusta de backup, metas estruturadas, Pomodoro configurável, histórico de foco e linha do tempo/relatórios individuais. A última execução de CI confirmada passou com 22 testes antes das correções de integridade mais recentes. A suíte agora declara 27 testes; a execução posterior ainda precisa ser confirmada. A migration aditiva de sessões de foco foi aplicada e conferida no Supabase.

**Ainda não é uma versão pronta para publicação.** Faltam validação funcional em navegador/aparelhos reais, teste de persistência e conflito após a nova coluna, confirmação do domínio CORS e republicação controlada da Edge Function, além das próximas frentes do pacote expandido.


## DOJO 2.5.1 — estabilização em andamento

A branch `dojo-2.5.1-stabilization` parte do commit publicado mais recente, sem alterar a branch de produção. Esta rodada corrige o temporizador de foco para calcular o tempo restante pelo prazo absoluto (incluindo a retomada ao voltar ao aplicativo) e preserva o histórico de conclusões de metas e etapas quando são reabertas. A publicação depende de CI e testes manuais em Android; o encerramento do processo pelo sistema operacional ainda exige validação específica.


### Validação automatizada DOJO 2.5.1

A branch de estabilização passou no GitHub Actions: sintaxe aprovada e **30 testes aprovados, 0 falhas** (run [49321482046](https://github.com/ricardodinho22-ctrl/Dojo-o-caminho-da-coer-ncia-/actions/runs/49321482046)). Isso não substitui a validação manual no Android. O PR #2 permanece em rascunho e não foi mesclado.
