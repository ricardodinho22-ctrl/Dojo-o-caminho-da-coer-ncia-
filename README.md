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

**Atenção:** a branch `dojo-2.5-release-candidate` é ambiente de desenvolvimento. Não configure o GitHub Pages de produção para publicar esta branch antes da conclusão do beta e da revisão final.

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

## DOJO Plus — beta gratuito

O espaço DOJO Plus já possui uma primeira implementação funcional na branch candidata:
- Rotinas de calistenia configuráveis, séries/repetições ou duração, marcação de séries e histórico de treinos.
- Registro de meditação silenciosa, respiração consciente e mantras/frases pessoais. O beta oferece registro e orientação textual; não inclui catálogo de áudio.
- Projetos/jornadas com intenção, prazo opcional, etapas, conclusão e pausa/retomada.
- Relatórios pessoais de 7, 30 e 90 dias, sem ranking ou julgamento.
- Dados Plus incluídos no backup JSON v5 e validados antes da restauração.
- Armazenamento local separado por conta no aparelho.

**Limitação temporária importante:** os dados Plus ainda não sincronizam com a nuvem. A migration aditiva `supabase/migrations/20261225090000_dojo_plus_data.sql` foi preparada, mas não foi aplicada porque o acesso administrativo ao Supabase precisa ser restabelecido e o schema/RLS reconfirmados. Até essa validação, o aplicativo informa que os registros Plus ficam no aparelho. Exporte backups para transferi-los.

Durante lançamento e beta, todos os módulos Plus implementados ficam gratuitos e desbloqueados. Não existe billing, assinatura, compra vitalícia, paywall, entitlement ou bloqueio. Áudios só poderão ser adicionados quando forem originais ou devidamente licenciados.

## Testes

- `npm test` executa os testes automatizados do projeto.
- GitHub Actions valida sintaxe JavaScript e executa a suíte na branch `dojo-2.5-release-candidate`.
- Consulte `DOJO_2.5_SCOPE.md`, `DOJO_2.5_AUDIT_LOG.md` e `TEST_PLAN_2.5.md` para escopo, decisões, riscos e roteiro de validação. `DOJO_PLUS_ARCHITECTURE.md` registra a preparação comercial futura sem ativação, e `I18N_ROADMAP.md` registra o plano de internacionalização ainda pendente.

## Estado atual

A branch candidata contém melhorias de segurança do cache, dependência Supabase fixada, validação robusta de backup v5, metas estruturadas, Pomodoro configurável, histórico de foco, linha do tempo e a primeira implementação local dos módulos DOJO Plus. A última execução confirmada do GitHub Actions na branch candidata (run #180, commit `ea2b3ebb51be3fe1218e7d95dd72e523cb24b82a`) passou com 32 testes, 0 falhas, além da verificação de sintaxe. A migration aditiva de sessões de foco foi aplicada e conferida no Supabase.

**A versão candidata ainda não está pronta para publicação.** A branch `dojo-2.5-release-candidate` foi criada sobre a referência estável para continuar a auditoria sem alterar a produção. A branch candidata está 35 commits à frente e zero atrás de `Versao-2.0`; a branch antiga `dojo-2.5-dev` foi preservada separadamente. A conexão administrativa do Supabase falhou nesta auditoria; schema, migrations e RLS precisam ser reconfirmados antes de novas alterações de banco. Faltam validação funcional em navegador/aparelhos reais, teste de persistência e conflito após a nova coluna, confirmação do domínio CORS e republicação controlada da Edge Function, além das próximas frentes do pacote expandido.


Plano mestre: `DOJO_2.5_MASTER_PLAN.md`. A PR #3 permanece draft, sem merge e sem publicação. Run #175 validou 32 testes; testes reais em Android, CORS, conflito concorrente, restauração e revisão legal continuam pendentes.
