# DOJO — Caminho da Coerência · Desenvolvimento 2.1

Aplicativo web instalável (PWA) para registrar compromissos, refletir sobre escolhas e acompanhar a própria evolução. O princípio central é coerência entre pensamento, palavra e ação — sem ranking e sem exigência de perfeição.

## Recursos da versão 2.0
- Painel diário com hábitos padrão, compromissos personalizados e missão diária com check-in, investigação de obstáculos, adaptação e reagendamento.
- Histórico de marcações e sequência de coerência (dias com ao menos uma ação).
- Marcos de sequência em 3, 7, 15 e 30 dias.
- Diário pessoal, metas e revisão semanal com perguntas abrangentes.
- Desafio de foco de cinco minutos associado às metas.
- 366 reflexões originais, uma por dia do ano (inclui 29 de fevereiro), e dois espaços para frases pessoais no Código.
- Lembretes de manhã e à noite enquanto o aplicativo estiver aberto.
- Login por e-mail/senha, recuperação de senha, sincronização opcional e detecção de conflitos entre aparelhos por revisão otimista.
- Armazenamento local, funcionamento básico offline e exportação/restauração JSON (backup v3, compatível com versões anteriores).
- PWA com atualização de cache versionada, telas iniciais de privacidade e termos e recursos básicos de acessibilidade.

## Publicar e instalar
Hospede os arquivos em HTTPS (GitHub Pages, Netlify ou Vercel). No Android, abra a URL no Chrome e escolha **Instalar app** ou **Adicionar à tela inicial**. O projeto é um PWA, não um APK nativo nem um app publicado na Play Store.

## Configurar o Supabase
1. Abra o projeto Supabase usado pelo DOJO.
2. A migração `schema.sql` já foi aplicada no projeto ativo; o histórico registra as versões 2, 3 e 4. Não é necessário executá-la novamente sem uma nova alteração de esquema.
3. Confirme em Authentication que o login por e-mail está habilitado e ajuste a confirmação de e-mail conforme desejar.
4. Configure as URLs permitidas de redirecionamento para o endereço publicado do DOJO, para que a recuperação de senha retorne ao aplicativo.
5. Entre no DOJO e teste criação de conta, login, saída, recuperação de senha e sincronização.
6. Use somente a chave pública `anon`/publishable no cliente. Nunca coloque `service_role` ou uma chave secret no aplicativo.

A tabela `dojo_profiles` mantém uma linha por usuário e as políticas RLS restringem leitura, inserção e atualização à própria conta. O cliente não deve ser considerado uma barreira de segurança; a proteção efetiva dos dados depende das políticas do Supabase.

## Dados, backup e sincronização
- Sem conexão com a nuvem, os dados ficam no armazenamento local do aparelho/navegador.
- Exporte backups JSON periodicamente, especialmente antes de atualizar ou trocar de aparelho.
- A persistência e a sincronização entre duas sessões/dispositivos foram testadas e aprovadas. O fluxo específico de conflito por edições offline simultâneas ainda precisa de teste antes do Plus.
- O lembrete de manhã/noite funciona enquanto o DOJO está aberto. Notificações confiáveis com o app fechado exigem serviço de push e infraestrutura adicional.
- O desafio de cinco minutos é um temporizador local; não bloqueia o uso do aparelho.

## Testar localmente
Os módulos ES e o PWA precisam de HTTP(S); não abra `index.html` diretamente.
```bash
python -m http.server 8000
```
Abra `http://localhost:8000`.

## Preparação para o DOJO Plus
A versão 2.0 mantém todos os recursos atuais gratuitos. Não há cobrança, paywall ou ativação de assinatura. Antes do Plus, concluir testes de segurança/RLS, persistência, sincronização, restauração de backup, recuperação de senha, acessibilidade, funcionamento offline e atualização PWA. A arquitetura comercial e os recursos Plus serão definidos somente depois dessa validação.


## Migração e concorrência
A versão atual utiliza a coluna `revision` em `dojo_profiles` para impedir que uma gravação antiga sobrescreva silenciosamente uma versão mais recente. Ao detectar conflito, o aplicativo pede que o usuário escolha entre manter os dados deste aparelho ou carregar os dados da nuvem. Execute novamente o `schema.sql` no Supabase antes de testar essa função. A tabela `dojo_schema_migrations` registra a versão de esquema aplicada.

## Exclusão de conta
A interface chama a Edge Function `delete-account`. Para ativá-la:
1. Instale e configure a CLI do Supabase no ambiente de desenvolvimento.
2. Configure `SUPABASE_SERVICE_ROLE_KEY` como secret no projeto Supabase. `SUPABASE_URL` e `SUPABASE_ANON_KEY` são disponibilizadas pelo ambiente Edge Functions. A chave service role deve existir somente como secret no servidor.
3. Publique com `supabase functions deploy delete-account`.
4. Teste com uma conta descartável e confirme que a autenticação e a linha em `dojo_profiles` são removidas.
A função valida o token do usuário antes de apagar a própria conta. Não publique a chave service role no GitHub nem no aplicativo.

## Privacidade e termos
`privacy.html` e `terms.html` são versões iniciais. Antes de lançamento público, identifique o responsável legal, defina canal de suporte/privacidade, confirme os fluxos de exclusão e revise os textos com orientação jurídica.

## Testes de validação
Consulte `TEST_PLAN_2.0.md` para o roteiro de migração do banco, publicação da função de exclusão, RLS com duas contas, conflitos entre aparelhos, backup/restauração, PWA e acessibilidade.

## Estado do lançamento
A versão publicada e a validação estática do GitHub Actions estão aprovadas no commit `b9df30a`. Persistência, sincronização entre sessões, isolamento entre contas e exclusão de conta foram validados. Ainda faltam testes de conflito offline simultâneo, backup/restauração, PWA/offline/acessibilidade em aparelhos reais, revisão legal e definição de contato de suporte. O Security Advisor indica proteção contra senhas vazadas desativada; verificar disponibilidade no plano e ativar no painel se elegível. O DOJO 2.0 continua gratuito; cobrança e direitos Plus permanecem desativados.
