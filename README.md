# DOJO — Caminho da Coerência · Versão 2.0

Aplicativo web instalável (PWA) para registrar compromissos, refletir sobre escolhas e acompanhar a própria evolução. O princípio central é coerência entre pensamento, palavra e ação — sem ranking e sem exigência de perfeição.

## Recursos da versão 2.0
- Painel diário com hábitos padrão e compromissos personalizados.
- Histórico de marcações e sequência de coerência (dias com ao menos uma ação).
- Marcos de sequência em 3, 7, 15 e 30 dias.
- Diário pessoal, metas e revisão semanal com perguntas abrangentes.
- Desafio de foco de cinco minutos associado às metas.
- Frases diárias rotativas e dois espaços para frases pessoais.
- Lembretes de manhã e à noite enquanto o aplicativo estiver aberto.
- Login por e-mail/senha, recuperação de senha e sincronização opcional com Supabase.
- Armazenamento local, funcionamento básico offline e exportação/restauração JSON.
- PWA com atualização de cache versionada.

## Publicar e instalar
Hospede os arquivos em HTTPS (GitHub Pages, Netlify ou Vercel). No Android, abra a URL no Chrome e escolha **Instalar app** ou **Adicionar à tela inicial**. O projeto é um PWA, não um APK nativo nem um app publicado na Play Store.

## Configurar o Supabase
1. Abra o projeto Supabase usado pelo DOJO.
2. No SQL Editor, execute o conteúdo atualizado de `schema.sql`. O script cria a tabela se necessário, adiciona os campos novos sem apagar os dados e recria as políticas RLS.
3. Confirme em Authentication que o login por e-mail está habilitado e ajuste a confirmação de e-mail conforme desejar.
4. Configure as URLs permitidas de redirecionamento para o endereço publicado do DOJO, para que a recuperação de senha retorne ao aplicativo.
5. Entre no DOJO e teste criação de conta, login, saída, recuperação de senha e sincronização.
6. Use somente a chave pública `anon`/publishable no cliente. Nunca coloque `service_role` ou uma chave secret no aplicativo.

A tabela `dojo_profiles` mantém uma linha por usuário e as políticas RLS restringem leitura, inserção e atualização à própria conta. O cliente não deve ser considerado uma barreira de segurança; a proteção efetiva dos dados depende das políticas do Supabase.

## Dados, backup e sincronização
- Sem conexão com a nuvem, os dados ficam no armazenamento local do aparelho/navegador.
- Exporte backups JSON periodicamente, especialmente antes de atualizar ou trocar de aparelho.
- A versão 2.0 preserva alterações locais pendentes quando a conexão retorna. A sincronização ainda precisa ser testada em múltiplos dispositivos e sob edições simultâneas; não assumir resolução automática de conflitos até essa validação.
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
